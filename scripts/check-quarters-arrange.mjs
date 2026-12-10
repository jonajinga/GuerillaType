#!/usr/bin/env node
/* Arrange in your quarters (plans/world.md, phase 2, "Gates"): the room on /you/quarters/#inside, driven as a person drives
   it, in the build served at BASE_URL (accounts on or off), in the light and the dark theme, and with reduced motion.

     Focus        the room takes the focus and says where the gorilla is
     Walk         the arrow keys walk; the live region names the thing beside
     Carry        E picks it up, R turns it, Enter sets it down where it may go, and the page says it is saved
     Escape       with nothing carried, Escape moves the focus to Leave (it never leaves the page itself)
     More         Arrange and the Cache are rows of the More menu (plans/world-town.md, section 5), on the page that is the whole window
     Drag         in Arrange, a press on a thing picks it up and a drag carries it with the pointer
     Help         the short help line until Arrange is on, the keys for arranging while it is
     Cache        shown only while arranging; it lists what is owned and not placed; Take out carries it, Enter sets it down, and the list is shorter
     Untaken      keys typed in a field elsewhere on the page are the field's, not the room's
     Touch        with a touch screen, a thing taken out of the Cache is turned, set down or put back with buttons (Turn, Set down, Put back), at least 44 px tall, shown only while a thing is carried
     Read back    the layout saved is the layout read after a reload
     Held         a drag of each kind of thing (floor, wall, under, desk, pet) across the room keeps it drawn and on the canvas on
                  every frame, by the scene's own record of what it drew (worldDrawnNow), red where it does not fit
     Press        a press without a drag holds a thing: it follows the mouse, Turn shows, R and the wheel turn it, a second press
                  sets it down, and its facing is saved and read back after a reload; a tap holds it on a touch screen
     One facing   a thing drawn the same at every facing (the cat's basket) shows no Turn, and R says it does not turn
     Quiet        (release 396) no words over the stage; Leave, Step outside, More, Turn, Set down and Put back icons alone, 44 px,
                  named, with tooltips; a thing picked up by a press stays where it stood; no flat outside painted before its drawing, on load or stepping out; How quarters work in
                  More with the controls; a thing held drawn on every frame as a finger or the mouse moves it, the page still
     Smooth       (release 400) a thing held follows a finger or the mouse on every frame of a drag, within 2 px of where it is
                  held, its squares snapped below it, green or red; it lands on those squares; the room is not drawn again while it
                  moves; and with Arrange off, a tap or a click on a thing walks the gorilla there and lifts nothing
     No console errors

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-quarters-arrange.mjs   (npm run quarters-arrange) */

import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { more } from "./lib/world-page.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, info = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${info !== "" ? `  ${info}` : ""}`); };

if (!B || !existsSync(join(ROOT, "_site/you/quarters/index.html"))) {
  console.log(`(skipped: ${!B ? "no BASE_URL" : "no built page at _site/you/quarters/"})`);
  process.exit(0);
}
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();

/* a person with the Bungalow, a stove, a lantern, a mug, a shelf, a cat, and a hammock not placed. The cat, whose basket is a
   unit square: a dog's bed is 1.3 wide (world-bake.mjs), and the Bungalow then has too little floor left for the hammock's sweep */
const IDS = ["q:step-1", "q:step-2", "q:step-3", "q:floor-stove", "q:light-lantern", "q:desk-mug", "q:shelf-bamboo", "q:floor-hammock", "q:animal-cat"];
async function seed(p, extra = []) {
  await p.goto(`${B}/privacy/`);
  await p.evaluate(async (ids) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((x) => {
      const at = new Date(Date.now() - 864e5).toISOString();
      x.sessions = [{ id: "s1", at, mode: "time", wpm: 40, raw: 44, acc: 97, cons: 80, chars: 600, correctChars: 590, errors: 3, ms: 120000, layout: "qwerty" }];
      x.lifetime = { sessions: 1 };
      x.depot = { bought: Object.fromEntries(ids.map((id) => [id, { at, price: 50 }])), banked: {}, drops: {} };
      x.preferences = { ...(x.preferences || {}), quarters: { places: { floor: "floor-stove", light: "light-lantern", desk: "desk-mug", shelf: "shelf-bamboo", pet: "animal-cat" } } };
      return x;
    });
  }, [...IDS, ...extra]);
}
const layoutNow = (p) => p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const q = (m.getActive().preferences || {}).quarters || {}; return q.layout || null; });
const said = (p) => p.evaluate(() => { const r = document.querySelector(".qworld"); const live = r && r.parentElement.querySelector("[aria-live]"); return `${live ? live.textContent : ""} | ${(document.getElementById("quarters-status") || {}).textContent || ""}`; });

async function run({ theme, reduced }) {
  const tag = `${theme}${reduced ? ", reduced motion" : ""}`;
  console.log(`\n${tag}`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: reduced ? "reduce" : "no-preference", serviceWorkers: "block" });
  await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  /* the build with accounts asks the account service, which no gate serves here */
  p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errs.push(c.text()); });
  await seed(p);
  await p.goto(`${B}/you/quarters/#inside`);
  const up = await p.waitForSelector(".qworld canvas", { timeout: 20000 }).then(() => true, () => false);
  chk(up, "the room opens on the canvas");
  if (!up) { await ctx.close(); return; }
  await p.waitForTimeout(1500);

  await p.focus(".qworld");
  await p.waitForTimeout(250);
  const first = await said(p);
  chk(/^[^|]*\S/.test(first), "focus: the room says where the gorilla is", first);

  /* walk until the stove is beside, a little further each time, round the room */
  /* a held key glides; with reduced motion one press is one square, so the presses stand for the time held */
  const walk = async (k, ms) => {
    if (reduced) { for (let i = 0; i < Math.max(1, Math.round(ms / 120)); i++) { await p.keyboard.press(k); await p.waitForTimeout(60); } await p.waitForTimeout(150); return; }
    await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(150);
  };
  /* the Cache, first, while the room is as the house set it, so a hammock has somewhere to go; then a reload puts the gorilla back at the door */
  chk(await p.evaluate(() => document.querySelector("[data-world-cache]").hidden), "cache: the Cache button shows only while arranging");
  const shortHelp = await p.textContent("#qworld-help");
  await more(p, "[data-world-arrange]"); await p.waitForTimeout(150);
  const longHelp = await p.textContent("#qworld-help");
  chk(/^Arrow keys or WASD walk\. Escape leaves the room\.$/.test(shortHelp) && /E picks up/.test(longHelp), "help: the short line until Arrange is on, the keys for arranging while it is", `${shortHelp} | ${longHelp}`);
  chk(await p.evaluate(() => { const h = document.getElementById("qworld-help"); return h.classList.contains("visually-hidden") && document.querySelector(".qworld").getAttribute("aria-describedby") === "qworld-help"; }), "help: the keys are the room's description for a screen reader, and never shown over the room (release 396)");
  await more(p, "[data-world-cache]"); await p.waitForTimeout(300);
  const rows = await p.evaluate(() => [...document.querySelectorAll("[data-take]")].map((b) => b.dataset.take));
  const countOf = (t) => Number((/\((\d+)\)/.exec(t) || [0, 0])[1]);
  const had = countOf(await p.evaluate(() => document.querySelector("[data-world-cache]").textContent));
  chk(rows.includes("floor-hammock"), "cache: what is owned and not placed is listed", rows.join(" "));
  if (rows.includes("floor-hammock")) {
    await p.click('[data-take="floor-hammock"]'); await p.waitForTimeout(300);
    const took = await said(p);
    chk(/Took the .* out of the Cache/.test(took), "cache: Take out carries it", took);
    await p.focus(".qworld");
    let down = "", last = ""; const seen = new Set();
    /* a hammock is long: sweep the floor in rows, trying both turns at each stop */
    const SWEEP = ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowLeft", "ArrowLeft", "ArrowLeft"];
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 6; i++) SWEEP.push(row % 2 ? "ArrowLeft" : "ArrowRight");
      SWEEP.push("ArrowDown");
    }
    for (const k of SWEEP) {
      for (const turn of [false, true]) {
        if (turn) await p.keyboard.press("r");
        await p.keyboard.press("Enter"); await p.waitForTimeout(300);
        const st = await said(p); last = st; seen.add(st.split("|")[0].trim());
        if (/Set down the [^.|]*hammock[^|]*Saved/i.test(st)) { down = st; break; }
      }
      if (down) break;
      await walk(k, 250);
    }
    chk(/Saved/.test(down), "cache: Enter sets it down, saved", down || `seen: ${[...seen].join(" / ")}`);
    const left = await p.evaluate(() => { const b = document.querySelector("[data-world-cache]"); return b ? b.textContent : ""; });
    chk(countOf(left) === had - 1, "cache: the list is one shorter", `${had} then ${left}`);
  }

  await p.reload();
  await p.waitForSelector(".qworld canvas", { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1500);
  await p.focus(".qworld"); await p.waitForTimeout(250);

  let n = 0;
  for (; n < 16 && !/stove/i.test(await said(p)); n++) await walk(["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"][n % 4], 250 + 60 * n);
  const beside = await said(p);
  chk(/stove/i.test(beside), "walk: the arrow keys walk, and the room names the thing beside", beside);

  await p.keyboard.press("e"); await p.waitForTimeout(300);
  const picked = await said(p);
  chk(/Picked up the/.test(picked), "carry: E picks up the thing beside", picked);
  const before = JSON.stringify(await layoutNow(p));
  let saved = "";
  /* the page's status keeps its last words, so a save is known by the thing it names */
  const SWEEP2 = ["ArrowDown", "ArrowLeft", "ArrowLeft"];
  for (let row = 0; row < 6; row++) { for (let i = 0; i < 6; i++) SWEEP2.push(row % 2 ? "ArrowLeft" : "ArrowRight"); SWEEP2.push(row < 3 ? "ArrowUp" : "ArrowDown"); }
  for (const k of SWEEP2) {
    await walk(k, 250);
    for (const turn of [true, true]) {
      if (turn) await p.keyboard.press("r");
      await p.keyboard.press("Enter"); await p.waitForTimeout(350);
      const st = await said(p);
      if (/Set down the [^.|]*stove[^|]*Saved/i.test(st)) { saved = st; break; }
    }
    if (saved) break;
  }
  chk(/Set down the [^.|]*stove[^|]*Saved/i.test(saved), "carry: R turns it, Enter sets it down, and it is saved", saved);
  chk(JSON.stringify(await layoutNow(p)) !== before, "the saved layout changed");

  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  const at = await p.evaluate(() => (document.activeElement && document.activeElement.matches("[data-quarters-leave]")) || false);
  chk(at, "escape: with nothing carried, Escape moves the focus to Leave, and the page stays", await p.evaluate(() => location.pathname));

  /* a drag: in Arrange, press each point of a grid over the canvas until a press picks a thing up, then drag it */
  await more(p, "[data-world-arrange]");
  const pressed = await p.getAttribute("[data-world-arrange]", "aria-pressed");
  chk(pressed === "true", "Arrange is pressed", pressed);
  const box = await (await p.$(".qworld canvas")).boundingBox();
  let got = "";
  outer: for (let y = 0.3; y < 0.9; y += 0.06) for (let x = 0.2; x < 0.85; x += 0.05) {
    const px = box.x + box.width * x, py = box.y + box.height * y;
    await p.mouse.move(px, py); await p.mouse.down(); await p.waitForTimeout(60);
    const s = await said(p);
    if (/Picked up the/.test(s)) {
      await p.mouse.move(px + 30, py + 12, { steps: 6 }); await p.waitForTimeout(100);
      await p.mouse.move(px + 60, py + 24, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(400);
      got = `${s.split("|")[0].trim()} then ${await said(p)}`;
      break outer;
    }
    await p.mouse.up();
  }
  chk(/Picked up the/.test(got) && /(Set down|Put back|back in the Cache|cannot|can't|not)/i.test(got.split(" then ")[1] || ""), "drag: a press picks a thing up and the pointer carries it to where it is let go", got);
  await p.keyboard.press("Escape");

  /* keys typed elsewhere are the field's */
  const typed = await p.evaluate(() => { const i = document.createElement("input"); i.id = "gate-field"; document.querySelector("main").append(i); return true; });
  if (typed) {
    const was = await said(p);
    await p.focus("#gate-field"); await p.keyboard.type("wasd e n r");
    const val = await p.inputValue("#gate-field"), now = await said(p);
    chk(val === "wasd e n r" && now === was, "untaken: keys typed in a field elsewhere are the field's", JSON.stringify(val));
  }

  /* read back */
  const kept = await layoutNow(p);
  await p.reload();
  await p.waitForSelector(".qworld canvas", { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1200);
  const again = await layoutNow(p);
  chk(kept && JSON.stringify(kept) === JSON.stringify(again), "read back: the layout saved is the layout after a reload", kept ? `${kept.things.length} things` : "none");
  chk(errs.length === 0, "no console errors", errs.slice(0, 3).join(" | "));
  await ctx.close();
}

/* touch: no keys to finish an Arrange, so the room's tools carry three buttons while a thing is carried */
async function touchRun() {
  console.log("\ntouch, 390 px");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await seed(p);
  await p.goto(`${B}/you/quarters/#inside`);
  const up = await p.waitForSelector(".qworld canvas", { timeout: 20000 }).then(() => true, () => false);
  chk(up, "touch: the room opens on the canvas");
  if (!up) { await ctx.close(); return; }
  await p.waitForTimeout(1500);
  const shown = (sel) => p.evaluate((q) => { const b = document.querySelector(q); return !!b && !b.hidden && b.offsetHeight > 0; }, sel);
  const BTN = ["[data-world-turn]", "[data-world-set]", "[data-world-back]"];
  const all = async (want) => { for (const b of BTN) if ((await shown(b)) !== want) return false; return true; };
  const cacheLabel = () => p.evaluate(() => document.querySelector("[data-world-cache]").textContent);
  chk(await all(false), "touch: Turn, Set down and Put back are hidden when nothing is carried");
  const tapMore = async (sel) => { await p.tap("#quarters-more"); await p.waitForSelector("#quarters-more-menu", { state: "visible" }); await p.tap(`#quarters-more-menu ${sel}`); };
  await tapMore("[data-world-arrange]"); await p.waitForTimeout(150);
  /* a tap on a thing holds it, and the three buttons show; Put back returns it */
  {
    const mids = await p.evaluate(() => document.querySelector(".qworld").worldMiddles());
    const m = mids.find((x) => x.found && x.on && x.id === "floor-stove") || mids.find((x) => x.found && x.on);
    if (m) {
      await p.touchscreen.tap(m.x, m.y); await p.waitForTimeout(400);
      const c = await p.evaluate(() => document.querySelector(".qworld").worldCarry());
      chk(!!c && c.held && await all(true), "touch: a tap on a thing holds it, and Turn, Set down and Put back show", JSON.stringify(c));
      await p.tap("[data-world-back]"); await p.waitForTimeout(300);
    } else chk(false, "touch: a tap on a thing holds it, and Turn, Set down and Put back show", "no thing found to tap");
  }
  const takeOut = async () => { await tapMore("[data-world-cache]"); await p.waitForTimeout(300); await p.tap('[data-take="floor-hammock"]'); await p.waitForTimeout(300); };
  await takeOut();
  chk(await all(true), "touch: the three buttons show while a thing is carried");
  const heights = await p.evaluate((sels) => sels.map((q) => document.querySelector(q).getBoundingClientRect().height), BTN);
  chk(heights.every((h) => h >= 44), "touch: each button is at least 44 px tall", heights.map(Math.round).join(" "));
  const label = await p.evaluate(() => [...document.querySelectorAll("[data-world-turn],[data-world-set],[data-world-back]")].map((b) => `${b.textContent.trim()}${b.querySelector("svg") ? "icon" : ""}:${b.getAttribute("aria-label")}:${b.dataset.tip}`).join(", "));
  chk(label === "icon:Turn:Turn, icon:Set down:Set down, icon:Put back:Put back", "touch: each button is its icon alone, named by its aria-label and its tooltip (release 396)", label);
  await p.tap("[data-world-back]"); await p.waitForTimeout(300);
  const back = await said(p);
  chk(/back in the Cache/.test(back) && await all(false) && /\(1\)/.test(await cacheLabel()), "touch: Put back returns a thing from the Cache to the Cache, and the buttons go", `${back} | ${await cacheLabel()}`);
  await takeOut();
  await p.tap("[data-world-turn]"); await p.waitForTimeout(300);
  const turned = await said(p);
  chk(/Turned the/.test(turned), "touch: Turn turns the thing carried", turned);
  let down = "";
  const SWEEP = ["ArrowUp", "ArrowUp", "ArrowLeft", "ArrowLeft"];
  for (let row = 0; row < 6; row++) { for (let i = 0; i < 6; i++) SWEEP.push(row % 2 ? "ArrowLeft" : "ArrowRight"); SWEEP.push("ArrowDown"); }
  for (const k of SWEEP) {
    for (const turn of [false, true]) {
      if (turn) await p.tap("[data-world-turn]");
      await p.tap("[data-world-set]"); await p.waitForTimeout(300);
      const st = await said(p);
      if (/Set down the [^.|]*hammock[^|]*Saved/i.test(st)) { down = st; break; }
    }
    if (down) break;
    await p.focus(".qworld");
    await p.keyboard.down(k); await p.waitForTimeout(250); await p.keyboard.up(k); await p.waitForTimeout(150);
  }
  chk(/Saved/.test(down), "touch: Set down places it, saved", down);
  chk(await all(false) && !/\(/.test(await cacheLabel()), "touch: the buttons are hidden again and the Cache is empty", await cacheLabel());
  chk(errs.length === 0, "touch: no console errors", errs.slice(0, 3).join(" | "));
  await ctx.close();
}

/* the mouse: a drag of each kind of thing, a press that holds, turning, and a thing with one facing */
async function mouseRun() {
  console.log("\nmouse, 1280 px");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errs.push(c.text()); });
  await seed(p);
  await p.goto(`${B}/you/quarters/#inside`);
  const up = await p.waitForSelector(".qworld canvas", { timeout: 20000 }).then(() => true, () => false);
  chk(up, "mouse: the room opens on the canvas");
  if (!up) { await ctx.close(); return; }
  await p.waitForTimeout(1500);
  const room = (f, a) => p.evaluate(([fn, arg]) => document.querySelector(".qworld")[fn](arg), [f, a]);
  const frame = () => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  await more(p, "[data-world-arrange]"); await p.waitForTimeout(150);
  const box = await (await p.$(".qworld canvas")).boundingBox();
  /* a path over the whole canvas, row by row, through squares where a thing fits and where it does not */
  const path = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) path.push([box.x + box.width * (0.12 + 0.12 * (r % 2 ? 6 - c : c)), box.y + box.height * (0.2 + 0.15 * r)]);
  for (const [kind, id] of [["floor", "floor-stove"], ["wall", "shelf-bamboo"], ["under", "floor-rug-teal"], ["desk", "desk-mug"], ["pet", "animal-cat"]]) {
    const m = (await room("worldMiddles")).find((x) => x.id === id && x.on && x.found) || await room("worldFind", id);
    if (!m) { chk(false, `held: a ${kind} thing (${id}) can be found to drag`, "no point of its picture finds it"); continue; }
    await p.mouse.move(m.x, m.y); await p.mouse.down();
    let frames = 0, gone = [], red = 0;
    for (const [x, y] of path) {
      await p.mouse.move(x, y, { steps: 3 }); await frame();
      const d = await room("worldDrawnNow"), c = await room("worldCarry");
      frames++;
      const it = d.items.find((q) => q.id === id);
      if (!c || c.id !== id || !it || !it.on) gone.push(`${Math.round(x - box.x)},${Math.round(y - box.y)}`);
      if (d.marks && !d.marks.ok) red++;
    }
    await p.mouse.up(); await p.waitForTimeout(300);
    if (await room("worldCarry")) { await p.keyboard.press("Escape"); await p.waitForTimeout(200); }
    chk(frames === path.length && !gone.length, `held: a ${kind} thing (${id}) dragged across the room is drawn on the canvas on every frame`, `${frames} frames, ${red} red${gone.length ? `; gone at ${gone.slice(0, 4).join(" ")}` : ""}`);
    if (kind === "floor") chk(red > 0, "held: where a thing does not fit, its squares show red and it stays drawn", `${red} red frames of ${frames}`);
  }

  /* a press without a drag holds the stove: it follows the mouse, R and the wheel turn it, a second press sets it down */
  const m = (await room("worldMiddles")).find((x) => x.id === "floor-stove" && x.on && x.found);
  if (m) {
    await p.mouse.click(m.x, m.y); await p.waitForTimeout(300);
    const c0 = await room("worldCarry");
    chk(!!c0 && c0.held && c0.turnShown && await p.isVisible("[data-world-set]"), "press: a press without a drag holds the thing, and Turn and Set down show", JSON.stringify(c0));
    const r0 = c0 ? c0.turned : 0;
    await p.keyboard.press("r"); await p.waitForTimeout(250);
    const r1 = (await room("worldCarry") || {}).turned;
    await p.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5); await p.mouse.wheel(0, 120); await p.waitForTimeout(400);
    const r2 = (await room("worldCarry") || {}).turned;
    chk(r1 === ((r0 + 1) & 3) && r2 === ((r0 + 2) & 3), "press: R and the mouse wheel each turn it a quarter", `${r0} then ${r1} then ${r2}`);
    let down = null;
    for (const [x, y] of path) {
      await p.mouse.move(x, y, { steps: 2 }); await frame();
      const c = await room("worldCarry");
      if (c && c.at && !c.why) { const was = JSON.stringify(c.at); await p.mouse.click(x, y); await p.waitForTimeout(400); if (!(await room("worldCarry"))) { down = was; break; } }
    }
    const stove = ((await layoutNow(p)) || { things: [] }).things.find((e) => e.id === "floor-stove");
    chk(!!down && stove && (stove.r || 0) === r2, "press: it follows the mouse, and a second press sets it down where it fits, turned", `${down} | saved ${JSON.stringify(stove)}`);
    await p.reload(); await p.waitForSelector(".qworld canvas", { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1200);
    const again = ((await layoutNow(p)) || { things: [] }).things.find((e) => e.id === "floor-stove");
    chk(again && (again.r || 0) === r2, "press: the turn is saved and read back after a reload", JSON.stringify(again));
  } else chk(false, "press: a press without a drag holds the thing", "the stove was not found");

  /* one facing: the cat's basket is drawn the same at every facing, so it shows no Turn, and R says it does not turn */
  await more(p, "[data-world-arrange]"); await p.waitForTimeout(150);
  const pet1 = await room("worldFind", "animal-cat");
  if (pet1) {
    await p.mouse.click(pet1.x, pet1.y); await p.waitForTimeout(300);
    await p.keyboard.press("r"); await p.waitForTimeout(250);
    const c = await room("worldCarry"), words = await said(p);
    chk(!!c && !c.turnShown && c.turned === 0 && /does not turn\./.test(words) && !(await p.isVisible("[data-world-turn]")), "one facing: a thing drawn the same at every facing shows no Turn, and R says it does not turn", `${JSON.stringify(c)} | ${words}`);
    await p.keyboard.press("Escape");
  } else chk(false, "one facing: a thing drawn the same at every facing shows no Turn, and R says it does not turn", "the cat was not found");
  chk(errs.length === 0, "mouse: no console errors", errs.slice(0, 3).join(" | "));
  await ctx.close();
}

/* The quiet room (release 396; the owner, December 10, 2026: "There is entirely too much text and menu items here"), on a phone by
   touch and on a computer by mouse: no words over the stage (no help line, step, coins or caption), every control over it an icon
   alone with a name and a tooltip, no flat picture painted before the drawing outside or in, How quarters work in More, and a
   thing held drawn on every frame while a finger or the mouse moves it, the page never scrolling. */
async function quietRun() {
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
    const tag = touch ? "quiet, touch, 390 px" : "quiet, mouse, 1440 px";
    console.log(`\n${tag}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, serviceWorkers: "block" });
    /* every drawing of the outside put in while the outside is in view, from the first moment of the page */
    await ctx.addInitScript(() => {
      window.__outside = [];
      new MutationObserver((ms) => {
        for (const m of ms) for (const n of m.addedNodes) {
          if (n.nodeType !== 1 || !n.matches("svg.quarters-outside__svg, svg.quarters-outside__wait")) continue;
          const v = n.closest("[data-quarters-outside]");
          if (v && !v.hidden) window.__outside.push(n.getAttribute("class"));
        }
      }).observe(document, { childList: true, subtree: true });
    });
    const p = await ctx.newPage(), errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errs.push(c.text()); });
    await seed(p);
    const press = (sel) => (touch ? p.tap(sel) : p.click(sel));
    const flat = () => p.evaluate(() => window.__outside.filter((c) => !/--iso|__wait/.test(c)));
    /* outside first: the drawing's placeholder, then the drawing, never the flat picture */
    await p.goto(`${B}/you/quarters/`);
    const iso = await p.waitForFunction(() => document.querySelector("[data-quarters-outside-art]").dataset.outside === "iso", null, { timeout: 20000 }).then(() => true, () => false);
    const seen = await p.evaluate(() => window.__outside);
    chk(iso && !(await flat()).length, `${tag}: the outside opens on its drawing, with no flat picture painted first`, seen.join(" | "));
    /* the words over the stage: none but the buttons' (and nothing at all of the old step, coins, caption or help line) */
    const words = () => p.evaluate(() => {
      const shown = (e) => e.getClientRects().length && !e.closest(".visually-hidden, [hidden], dialog:not([open])") && getComputedStyle(e).visibility !== "hidden";
      const texts = [...document.querySelectorAll("[data-quarters-bar] *, [data-quarters-scene] *, .qbar__leave")].filter((e) => shown(e) && !e.closest(".qspot, .qmenu"))
        .flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()));
      const gone = [".qbar__info", "[data-quarters-coins]", "[data-quarters-caption]", ".qbar__help", ".qworld__help"].filter((q) => document.querySelector(q));
      const step = document.querySelector("[data-quarters-step]");
      return { texts, gone, stepHidden: !!step && !!step.closest(".visually-hidden") };
    });
    /* each control over the stage: an icon alone, 44 by 44 px, named, with a tooltip of its name */
    const icons = (sels) => p.evaluate((sels) => sels.map((q) => {
      const b = document.querySelector(q);
      if (!b || b.hidden || !b.getClientRects().length) return `${q}: not shown`;
      const r = b.getBoundingClientRect(), name = b.getAttribute("aria-label") || "";
      const ok = !!b.querySelector("svg") && !b.textContent.trim() && name && b.dataset.tip === name && r.width >= 44 && r.height >= 44;
      return ok ? "" : `${q}: "${b.textContent.trim()}" ${name} ${b.dataset.tip} ${Math.round(r.width)}x${Math.round(r.height)}`;
    }).filter(Boolean), sels);
    await press("[data-quarters-in]");
    const up = await p.waitForSelector(".qworld canvas", { timeout: 20000 }).then(() => true, () => false);
    chk(up, `${tag}: the room opens on the canvas`);
    if (!up) { await ctx.close(); continue; }
    await p.waitForTimeout(1200);
    await p.focus(".qworld"); await p.keyboard.down("ArrowRight"); await p.waitForTimeout(300); await p.keyboard.up("ArrowRight"); await p.waitForTimeout(300);
    const wd = await words();
    chk(!wd.texts.length && !wd.gone.length && wd.stepHidden, `${tag}: no words over the room: no help line, step, coins or caption (the step is said to a screen reader alone)`, JSON.stringify(wd));
    const bad = await icons(["[data-quarters-leave]", "[data-quarters-out]", "#quarters-more"]);
    chk(!bad.length, `${tag}: Leave, Step outside and More are icons alone, 44 px, each with a name and a tooltip`, bad.join(" | "));
    chk(await p.locator('[data-quarters-bar] .qbar__top > [data-opens="quarters-help"], .qbar__help').count() === 0, `${tag}: no separate help button over the room`);
    /* How quarters work: the site's information window, from More, with the keys in it */
    await press("#quarters-more");
    await p.waitForSelector("#quarters-more-menu", { state: "visible" });
    await press('#quarters-more-menu [data-opens="quarters-help"]');
    await p.waitForSelector("#quarters-help[open]", { timeout: 3000 }).catch(() => {});
    const help = await p.evaluate(() => { const d = document.getElementById("quarters-help"); return d && d.open ? [...d.querySelectorAll("dt")].map((x) => x.textContent.trim()) : []; });
    chk(["Arranging", "Keys"].every((x) => help.includes(x)), `${tag}: How quarters work, in More, opens the information window with the controls (Arranging, and Keys)`, help.join(", "));
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    /* a thing held: the three carry buttons are icons alone, and it is drawn on every frame while it moves, the page still */
    await more(p, "[data-world-arrange]"); await p.waitForTimeout(150);
    const m = (await p.evaluate(() => document.querySelector(".qworld").worldMiddles())).find((x) => x.found && x.on && x.id === "floor-stove");
    if (!m) { chk(false, `${tag}: the stove can be found to hold`); await ctx.close(); continue; }
    const box0 = await p.evaluate(() => (document.querySelector(".qworld").worldDrawnNow().items.find((q) => q.id === "floor-stove") || {}).box);
    if (touch) await p.touchscreen.tap(m.x, m.y); else await p.mouse.click(m.x, m.y);
    await p.waitForTimeout(400);
    const box1 = await p.evaluate(() => (document.querySelector(".qworld").worldDrawnNow().items.find((q) => q.id === "floor-stove") || {}).box);
    chk(!!box0 && !!box1 && box0.every((v, i) => Math.abs(v - box1[i]) < 1), `${tag}: a thing picked up by a ${touch ? "tap" : "click"} stays where it stood, drawn in the same place`, `${JSON.stringify(box0)} then ${JSON.stringify(box1)}`);
    const bad2 = await icons(["[data-world-turn]", "[data-world-set]", "[data-world-back]"]);
    chk(!bad2.length, `${tag}: Turn, Set down and Put back show while a thing is held, icons alone, 44 px, each with a name and a tooltip`, bad2.join(" | "));
    await p.evaluate(() => {
      const w = (window.__held = { frames: 0, gone: 0, moved: new Set(), scrolled: 0 });
      const tick = () => {
        const r = document.querySelector(".qworld"), c = r.worldCarry();
        if (c) { w.frames++; const it = r.worldDrawnNow().items.find((q) => q.id === c.id); if (!it || !it.on) w.gone++; w.moved.add(JSON.stringify(c.at)); }
        if (scrollX || scrollY || document.scrollingElement.scrollTop || document.querySelector("[data-quarters-scene]").scrollTop) w.scrolled++;
        w.raf = requestAnimationFrame(tick);
      };
      tick();
    });
    const cv = await (await p.$(".qworld canvas")).boundingBox();
    const pts = [];
    for (let i = 0; i <= 16; i++) pts.push([cv.x + cv.width * (0.25 + 0.5 * i / 16), cv.y + cv.height * (0.4 + 0.2 * Math.sin(i / 2))]);
    const frame = () => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    if (touch) {
      /* a finger drags the thing held: it follows the finger, and is set down where the finger lifts, or stays held there where it does not fit */
      const cdp = await ctx.newCDPSession(p);
      const t = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
      await t("touchStart", ...pts[0]);
      for (const pt of pts) { await t("touchMove", ...pt); await frame(); }
      await t("touchEnd", 0, 0);
    } else {
      for (const [x, y] of pts) { await p.mouse.move(x, y, { steps: 2 }); await frame(); }
    }
    await p.waitForTimeout(300);
    const held = await p.evaluate(() => { cancelAnimationFrame(window.__held.raf); const w = window.__held; return { frames: w.frames, gone: w.gone, spots: w.moved.size, scrolled: w.scrolled }; });
    chk(held.frames > 5 && !held.gone && held.spots > 2 && !held.scrolled, `${tag}: the thing held follows the ${touch ? "finger" : "mouse"}, is drawn on every frame, and the page never scrolls`, JSON.stringify(held));
    const after = await p.evaluate(() => document.querySelector(".qworld").worldCarry());
    if (after) await p.keyboard.press("Escape");
    /* back out: the outside comes back as its drawing, never the flat picture */
    await p.evaluate(() => { window.__outside = []; });
    await press("[data-quarters-out]");
    await p.waitForFunction(() => document.querySelector("[data-quarters-outside-art]").dataset.outside === "iso" && !document.querySelector("[data-quarters-outside]").hidden, null, { timeout: 20000 }).catch(() => {});
    chk(!(await flat()).length, `${tag}: stepping outside shows the drawing, with no flat picture first`, (await p.evaluate(() => window.__outside)).join(" | "));
    chk(errs.length === 0, `${tag}: no console errors`, errs.slice(0, 3).join(" | "));
    await ctx.close();
  }
}

/* Smooth (release 400): a thing held follows the finger or the mouse continuously, drawn off the squares on a canvas of its own,
   its box a fixed distance from the pointer on every frame of a drag, within 2 px; the squares where it would land stay on
   squares, green where it fits and red where not; it lands on those squares when let go; and the room under it is not drawn
   again while it moves. With Arrange off, a tap or a click on a thing walks the gorilla there and lifts nothing. */
async function smoothRun() {
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
    const tag = touch ? "smooth, touch, 390 px" : "smooth, mouse, 1440 px";
    console.log(`\n${tag}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, serviceWorkers: "block" });
    const p = await ctx.newPage(), errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
    p.on("console", (c) => { if (c.type() === "error" && !/Failed to load resource/.test(c.text())) errs.push(c.text()); });
    await seed(p);
    await p.goto(`${B}/you/quarters/#inside`);
    const up = await p.waitForSelector(".qworld canvas", { timeout: 20000 }).then(() => true, () => false);
    chk(up, `${tag}: the room opens on the canvas`);
    if (!up) { await ctx.close(); continue; }
    await p.waitForTimeout(1500);
    const room = (fn, ...a) => p.evaluate(([fn, a]) => document.querySelector(".qworld")[fn](...a), [fn, a]);
    const cdp = touch ? await ctx.newCDPSession(p) : null;
    const t = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    const tap = async (x, y) => { if (touch) { await t("touchStart", x, y); await t("touchEnd", 0, 0); } else await p.mouse.click(x, y); };
    const frame = () => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));

    /* Arrange off: a tap on the stove says its name, walks the gorilla toward it, and lifts nothing */
    const m0 = (await room("worldMiddles")).find((x) => x.found && x.on && x.id === "floor-stove");
    if (!m0) { chk(false, `${tag}: the stove can be found`); await ctx.close(); continue; }
    const w0 = await room("worldWalker");
    await tap(m0.x, m0.y);
    let lifted = false, walked = false;
    for (let i = 0; i < 15; i++) { await p.waitForTimeout(100); if (await room("worldCarry")) lifted = true; const w1 = await room("worldWalker"); if (w1.walking || Math.hypot(w1.x - w0.x, w1.y - w0.y) > 0.2) walked = true; }
    const words = await said(p);
    chk(!lifted && walked && /The stove|The .*stove/i.test(words) && !(await room("worldFloat")), `${tag}: with Arrange off, a ${touch ? "tap" : "click"} on a thing walks the gorilla there and lifts nothing`, `${words}; walked ${walked}, lifted ${lifted}`);
    await p.waitForTimeout(1500);

    /* Arrange on: press the stove and drag it, frame by frame */
    await more(p, "[data-world-arrange]"); await p.waitForTimeout(200);
    const m = (await room("worldMiddles")).find((x) => x.found && x.on && x.id === "floor-stove");
    if (!m) { chk(false, `${tag}: the stove can be found to hold`); await ctx.close(); continue; }
    const box0 = ((await room("worldDrawnNow")).items.find((q) => q.id === "floor-stove") || {}).box;
    /* the sampler: on every frame, where the pointer last was and where the float's box is */
    await p.evaluate(() => {
      const s = (window.__smooth = { frames: [], px: null });
      document.addEventListener("pointermove", (e) => { s.px = [e.clientX, e.clientY]; }, true);
      document.addEventListener("pointerdown", (e) => { s.px = [e.clientX, e.clientY]; }, true);
      const tick = () => {
        const r = document.querySelector(".qworld"), f = r.worldFloat(), c = r.worldCarry(), d = r.worldDrawnNow();
        if (c && s.px) s.frames.push({ px: s.px.slice(), box: f && f.shown ? f.box : null, at: c.at, why: c.why, marks: d.marks, draws: r.worldMarksWork().draws });
        s.raf = requestAnimationFrame(tick);
      };
      tick();
    });
    const x0 = Math.round(m.x), y0 = Math.round(m.y);
    if (touch) await t("touchStart", x0, y0); else { await p.mouse.move(x0, y0); await p.mouse.down(); }
    await frame();
    const lifted0 = await room("worldFloat");
    const boxL = lifted0 && lifted0.box;
    const cvb = await (await p.$(".qworld canvas")).boundingBox();
    /* a path in small steps across the room and back, as a hand moves, ending where the stove fits */
    const pts = [];
    for (let i = 1; i <= 40; i++) pts.push([Math.round(x0 + (cvb.width * 0.3) * Math.sin(i / 7)), Math.round(y0 + (cvb.height * 0.12) * Math.sin(i / 5))]);
    let fitAt = null;
    for (const [x, y] of pts) {
      if (touch) await t("touchMove", x, y); else await p.mouse.move(x, y);
      await frame();
      const c = await room("worldCarry");
      if (c && c.at && !c.why) fitAt = [x, y];
    }
    if (fitAt) { if (touch) await t("touchMove", ...fitAt); else await p.mouse.move(...fitAt); await frame(); await frame(); }
    const before = await room("worldCarry");
    const s = await p.evaluate(() => { cancelAnimationFrame(window.__smooth.raf); return window.__smooth.frames; });
    if (touch) await t("touchEnd", 0, 0); else await p.mouse.up();
    await p.waitForTimeout(500);
    const after = await room("worldCarry");
    const lay = await layoutNow(p);
    const placed = lay && lay.things.find((e) => e.id === "floor-stove");

    chk(!!box0 && !!boxL && box0.every((v, i) => Math.abs(v - (boxL[i] - (i === 0 ? cvb.x : i === 1 ? cvb.y : 0))) < 1.5), `${tag}: lifted, the thing is drawn where it stood, with no jump`, `${JSON.stringify(box0)} then ${JSON.stringify(boxL)}`);
    const moved = s.filter((f) => f.box);
    const off0 = moved.length ? [moved[0].box[0] - moved[0].px[0], moved[0].box[1] - moved[0].px[1]] : [0, 0];
    const dev = moved.map((f) => Math.max(Math.abs(f.box[0] - f.px[0] - off0[0]), Math.abs(f.box[1] - f.px[1] - off0[1])));
    const gone = s.filter((f) => !f.box).length;
    chk(moved.length >= 30 && !gone && Math.max(...dev) <= 2, `${tag}: the thing held follows the ${touch ? "finger" : "mouse"} on every frame of a drag, its box within 2 px of where the pointer holds it`, `${moved.length} frames, ${gone} without it, worst ${Math.max(...dev).toFixed(2)} px`);
    const spots = new Set(s.map((f) => JSON.stringify(f.at)));
    const onSquares = s.every((f) => !f.at || (Number.isInteger(f.at.at[0]) && Number.isInteger(f.at.at[1]) && f.marks && f.marks.cells > 0 && f.marks.ok === !f.why));
    chk(spots.size > 2 && onSquares && s.some((f) => f.why) && s.some((f) => f.at && !f.why), `${tag}: the squares where it would land stay on squares, green where it fits and red where it does not`, `${spots.size} spots, ${s.filter((f) => f.why).length} red frames of ${s.length}`);
    const draws = s.length > 6 ? s[s.length - 1].draws - s[5].draws : -1;
    chk(draws === 0, `${tag}: the room under it is not drawn again while it moves (only the thing and its squares)`, `${draws} draws of the room over ${s.length - 6} frames`);
    chk(!!fitAt && !after && !!placed && JSON.stringify([placed.room, placed.at, placed.r || 0]) === JSON.stringify([before.at.room, before.at.at, before.at.r || 0]) && !(await room("worldFloat")),
      `${tag}: let go, it lands on the squares shown under it, and the float is gone`, `${JSON.stringify(before && before.at)} then ${JSON.stringify(placed)}`);
    const drawnAfter = (await room("worldDrawnNow")).items.filter((q) => q.id === "floor-stove");
    chk(drawnAfter.length === 1 && !drawnAfter[0].float && drawnAfter[0].on, `${tag}: and the room draws it there, once`, JSON.stringify(drawnAfter));
    chk(errs.length === 0, `${tag}: no console errors`, errs.slice(0, 3).join(" | "));
    await ctx.close();
  }
}

try {
  await smoothRun();
  await quietRun();
  await mouseRun();
  await touchRun();
  await run({ theme: "light", reduced: false });
  await run({ theme: "dark", reduced: false });
  await run({ theme: "light", reduced: true });
} finally { await browser.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
