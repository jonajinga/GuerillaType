#!/usr/bin/env node
/* The games page's pictures and loops (src/games.njk; the owner, December
   25, 2026: "Yes all 16 same size and moving"). `npm run game-loops` makes
   them, and docs/gates.md says when.

     A. The files: a still and a loop for every tile, and a square pair for the
        two columns of a phone, each named by a hash of its bytes, and none
        left over. A still is 800 by 500, or 480 by 480, and 40 KB or less; a
        loop is H.264, the same size, silent, five seconds or less, and 400 KB
        or less.
     B. No loop flashes more than twice in a second, in light or in red, going
        round (scripts/lib/flash.mjs). The files themselves are read, by the
        browser, which has the decoder.
     C. The page, on a computer and a phone: every tile has its still, all of
        one size, and its picture and its loop are hidden from a screen reader.
        No loop is asked for before its tile is about to play.
     D. On a computer the tile pointed at plays, or the one with the
        keyboard's focus, one at a time, and it stops as it is left.
     E. On a phone two stand in a row, and the row nearest the middle plays,
        one and then the other, each once, and rests on its stills; it plays
        again when it has left the middle and come back.
     F. None with motion off in Settings, with reduced motion, or with the
        phone's data saver on; and a loop that does not come leaves the still.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run games-tiles
          (--files: A and B alone, which need no build) */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), FILES = process.argv.includes("--files");
const DIR = "src/assets/img/game-loops", LIST = JSON.parse(readFileSync("src/_data/gameLoopFiles.json", "utf8"));
const GAMES = (await import("../src/_data/games.js")).default, IDS = [...GAMES.map((g) => g.id), "two", "together"];
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`); ok ? pass++ : fail++; };

console.log("A. the files");
{
  const KINDS = ["still", "loop", "squareStill", "squareLoop"], missing = IDS.filter((id) => !LIST[id] || KINDS.some((k) => !LIST[id][k] || !existsSync(join(DIR, LIST[id][k]))));
  chk(!missing.length && Object.keys(LIST).length === IDS.length, `a still and a loop, wide and square, for each of the ${IDS.length} tiles`, `missing: ${missing.join(", ")}`);
  const named = Object.values(LIST).flatMap((x) => Object.values(x)), wrong = named.filter((f) => existsSync(join(DIR, f)) && !f.includes(`-${createHash("sha256").update(readFileSync(join(DIR, f))).digest("hex").slice(0, 8)}.`));
  chk(!wrong.length, "each name holds the hash of its bytes, so a file that changes has a new address", wrong.join(", "));
  const over = readdirSync(DIR).filter((f) => !named.includes(f));
  chk(!over.length, "none is left over", over.join(", "));
  const stills = [], loops = [];
  for (const [id, f, w, h] of Object.entries(LIST).flatMap(([id, f]) => [[id, f, 800, 500], [`${id}, square`, { still: f.squareStill, loop: f.squareLoop }, 480, 480]])) {
    const s = readFileSync(join(DIR, f.still)), m = await sharp(s).metadata(), v = readFileSync(join(DIR, f.loop));
    if (m.width !== w || m.height !== h || m.format !== "webp" || s.length > 40960) stills.push(`${id}: ${m.width} by ${m.height}, ${s.length} bytes`);
    if (v.length > 409600 || !v.includes("avc1") || v.includes("mp4a") || v.indexOf("moov") > v.indexOf("mdat")) loops.push(`${id}: ${v.length} bytes`);
  }
  chk(!stills.length, "each still is 800 by 500, or 480 by 480, and at most 40 KB", stills.join("; "));
  chk(!loops.length, "each loop is H.264 with no sound, at most 400 KB, and begins before it is whole", loops.join("; "));
}

const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
console.log("B. the flashes");
{
  const srv = createServer((q, r) => { const f = join(DIR, q.url.slice(1).replace(/[^a-z0-9.-]/g, "")); if (q.url === "/") { r.setHeader("content-type", "text/html"); r.end("<!doctype html><title>x</title>"); } else if (existsSync(f)) { r.setHeader("content-type", "video/mp4"); r.end(readFileSync(f)); } else { r.statusCode = 404; r.end(); } });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const at = `http://127.0.0.1:${srv.address().port}`, read = {};
  /* Every frame in turn, by its time: a slow machine misses none. */
  const count = async (p, name) => p.evaluate(async ([src, fn]) => {
    const counter = (0, eval)(`(${fn})`), v = document.createElement("video"); v.muted = true; v.src = URL.createObjectURL(await (await fetch(src)).blob());
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error("it does not play")); });
    const z = 8, w = v.videoWidth === v.videoHeight ? 40 : 60, h = v.videoWidth === v.videoHeight ? 40 : 37, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }), C = counter(w, h, z), n = Math.round(v.duration * 30), kept = [];
    for (let i = 0; i < n; i++) { await new Promise((ok) => { v.onseeked = ok; v.currentTime = (i + 0.5) / 30; }); g.drawImage(v, 0, 0, w, h); kept.push(g.getImageData(0, 0, w, h).data); }
    for (let i = 0; i < n * 2; i++) C.see(kept[i % n], i / 30);
    const r = C.sum((n * 2) / 30); return { secs: v.duration, wide: v.videoWidth, high: v.videoHeight, light: r.light.most, red: r.red.most };
  }, [`/${name}`, counter.toString()]);
  const todo = Object.entries(LIST).flatMap(([id, f]) => [[id, f], [`${id}-square`, { loop: f.squareLoop }]]), one = async () => { const p = await browser.newPage(); await p.goto(at); for (let x; (x = todo.shift()); ) read[x[0]] = await count(p, x[1].loop).catch((e) => ({ error: e.message })); await p.close(); };
  await Promise.all([one(), one(), one(), one()]);
  srv.close();
  const all = Object.entries(read), odd = all.filter(([id, r]) => r.error || `${r.wide} by ${r.high}` !== (/-square$/.test(id) ? "480 by 480" : "800 by 500") || r.secs > 5.05), bad = all.filter(([, r]) => !(r.light <= 2 && r.red <= 2));
  chk(all.length === IDS.length * 2 && !odd.length, "each loop plays, at its size, for five seconds or less", JSON.stringify(odd));
  chk(!bad.length, `none of the ${all.length} flashes more than twice in a second (the most is ${Math.max(...all.map(([, r]) => Math.max(r.light, r.red)))})`, JSON.stringify(bad));
}

if (!FILES) {
  const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, WIDE = { viewport: { width: 1440, height: 900 } };
  const open = async (view, { before = null, first = null, gone = false, ...o } = {}) => {
    const ctx = await browser.newContext({ ...view, serviceWorkers: "block", ...o }), p = await ctx.newPage(), asked = [], errors = [];
    if (before) await ctx.addInitScript(before);
    /* How many play at once, seen in every frame. */
    await ctx.addInitScript(() => { window.__most = 0; const f = () => { window.__most = Math.max(window.__most, document.querySelectorAll(".game-tile video.is-on").length); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    p.on("request", (r) => { if (/game-loops\/.*\.mp4/.test(r.url())) asked.push(r.url().split("/").pop().split("-")[0]); }); p.on("pageerror", (e) => errors.push(e.message));
    if (first) { await p.goto(`${B}/games/`, { waitUntil: "load" }); await p.evaluate(first); asked.length = 0; }
    if (gone) await p.route(/\.mp4/, (r) => r.abort());
    await p.goto(`${B}/games/`, { waitUntil: "load" }); await p.waitForTimeout(500);
    return { ctx, p, asked, errors };
  };
  const on = (p) => p.evaluate(() => { const v = [...document.querySelectorAll(".game-tile video.is-on")]; return v.length === 1 ? new URL(v[0].src, location).pathname.split("/").pop().split("-")[0] : v.length ? "many" : ""; });
  const until = async (p, want, ms = 4000) => { const end = Date.now() + ms; let is = await on(p); while (is !== want && Date.now() < end) { await p.waitForTimeout(60); is = await on(p); } return is === want; };
  const point = (p, id) => p.hover(`.game-tile[data-loop*="/${id}-"]`);
  const middle = (p, id) => p.evaluate((id) => { const r = document.querySelector(`.game-tile[data-loop*="/${id}-"] .game-tile__pic`).getBoundingClientRect(); scrollTo({ top: scrollY + (r.top + r.bottom) / 2 - innerHeight / 2, behavior: "instant" }); }, id);

  console.log("C and D. a computer");
  {
    const { ctx, p, asked, errors } = await open(WIDE);
    const s = await p.evaluate(() => [...document.querySelectorAll(".game-grid > .game-tile")].map((t) => { const i = t.querySelector(".game-tile__pic img"), r = i && i.getBoundingClientRect(); return { loop: t.dataset.loop || "", square: t.dataset.loopSquare || "", small: t.querySelector("source")?.getAttribute("srcset") || "", still: i ? i.getAttribute("src") : "", alt: i && i.getAttribute("alt"), hidden: t.querySelector(".game-tile__pic")?.getAttribute("aria-hidden"), size: r && `${Math.round(r.width)} by ${Math.round(r.height)}`, icon: !!t.querySelector(".icon") }; }));
    const want = IDS.filter((id) => id !== "together" || s.length === IDS.length);
    chk(s.length === want.length && s.every((x, i) => x.still.endsWith(LIST[want[i]].still) && x.loop.endsWith(LIST[want[i]].loop) && x.square.endsWith(LIST[want[i]].squareLoop) && x.small.endsWith(LIST[want[i]].squareStill)), `each of the ${s.length} tiles has its own still and loop, in the games' order`, JSON.stringify(s.map((x) => x.still)));
    chk(new Set(s.map((x) => x.size)).size === 1 && s.every((x) => x.alt === "" && x.hidden === "true" && !x.icon), "the pictures are of one size, hidden from a screen reader, with no icon", JSON.stringify(s[0]));
    chk(!asked.length, "no loop is asked for before a tile is pointed at", asked.join(", "));
    await point(p, "race"); chk(await until(p, "race"), "the tile pointed at plays", await on(p));
    chk(asked.length >= 1 && asked.every((x) => x === "race"), "and only its loop is asked for", asked.join(", "));
    const v = await p.evaluate(() => { const v = document.querySelector(".game-tile video"); return { muted: v.muted, inline: v.playsInline, controls: v.controls, hidden: v.getAttribute("aria-hidden"), tab: v.tabIndex, press: document.elementFromPoint(...(() => { const r = v.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()).closest("a")?.getAttribute("href") }; });
    chk(v.muted && v.inline && !v.controls && v.hidden === "true" && v.tab === -1 && v.press === "/practice/race/", "a loop is silent, inline, hidden from a screen reader, and no control: a press on it opens the game", JSON.stringify(v));
    await point(p, "fire"); chk(await until(p, "fire"), "the next tile pointed at takes its place", await on(p));
    await p.mouse.move(2, 400); chk(await until(p, "") && await p.waitForTimeout(400).then(() => p.evaluate(() => !document.querySelector(".game-tile video"))), "and it stops as it is left");
    await p.focus('.game-tile[data-game-id="catch"]'); await p.keyboard.press("Tab"); chk(await until(p, "race"), "the tile with the keyboard's focus plays", await on(p));
    chk(await p.evaluate(() => window.__most) === 1, "never two at once", await p.evaluate(() => window.__most));
    chk(!errors.length, "no error on the page", errors.join("; ")); await ctx.close();
  }
  console.log("E. a phone");
  {
    const { ctx, p, asked, errors } = await open(PHONE);
    const cols = await p.evaluate(() => { const r = [...document.querySelectorAll(".game-tile__pic")].map((x) => x.getBoundingClientRect()); return { lefts: new Set(r.map((x) => Math.round(x.left))).size, sizes: [...new Set(r.map((x) => `${Math.round(x.width)} by ${Math.round(x.height)}`))], square: Math.abs(r[0].width - r[0].height) < 1, still: document.querySelector(".game-tile__pic img").currentSrc, over: document.documentElement.scrollWidth > innerWidth }; });
    chk(cols.lefts === 2 && cols.sizes.length === 1 && cols.square && /-square-/.test(cols.still) && !cols.over, "two tiles to a row, square and of one size, with their own stills, and nothing sideways", JSON.stringify(cols));
    asked.length = 0; await middle(p, "fire"); chk(await until(p, "fireworks"), "the first tile of the row nearest the middle plays", await on(p));
    chk(asked.length === 1 && await p.evaluate(() => /-square-/.test(document.querySelector(".game-tile video").src)), "and only its loop is asked for, the square one", asked.join(", "));
    chk(await until(p, "fire", 9000), "then the other", await on(p));
    chk(await until(p, "", 9000), "each once");
    await p.waitForTimeout(900); chk(await on(p) === "", "and the row rests on its stills", await on(p));
    await middle(p, "golf"); chk(await until(p, "stars"), "another row in the middle plays", await on(p));
    await middle(p, "fire"); chk(await until(p, "fireworks"), "one that left the middle and came back plays again", await on(p));
    chk(await p.evaluate(() => window.__most) === 1, "never two at once");
    chk(!errors.length, "no error on the page", errors.join("; ")); await ctx.close();
  }
  console.log("F. none");
  const saver = () => Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true, addEventListener() {} } }), off = async () => { const { writePreference } = await import("/assets/js/util/pref-write.js"); writePreference("motion", false); };
  await Promise.all([["with motion off in Settings", { first: off }], ["with reduced motion", { reducedMotion: "reduce" }], ["with the data saver on", { before: saver }]].flatMap(([name, o]) => [["a computer", WIDE], ["a phone", PHONE]].map(async ([on1, view]) => {
    const { ctx, p, asked } = await open(view, o);
    if (view === WIDE) await point(p, "race"); else await middle(p, "race");
    await p.waitForTimeout(1200);
    chk(!asked.length && !(await p.evaluate(() => document.querySelector(".game-tile video"))) && await p.evaluate(() => { const i = document.querySelector('.game-tile[data-loop*="/race-"] img'); return i.complete && i.naturalWidth > 0; }), `${name}, on ${on1}, the still and no loop`, asked.join(", ")); await ctx.close();
  })));
  for (const [name, view] of [["a computer", WIDE], ["a phone", PHONE]]) {
    const { ctx, p, asked, errors } = await open(view, { gone: true });
    if (view === WIDE) await point(p, "race"); else await middle(p, "race");
    await p.waitForTimeout(1500);
    chk(asked.length > 0 && !errors.length && await p.evaluate(() => !document.querySelector(".game-tile video")), `on ${name}, a loop that does not come leaves the still, and no error`, errors.join("; ")); await ctx.close();
  }
}
await browser.close();
console.log(`\ngames-tiles: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
