#!/usr/bin/env node
/* World by World (plans/worlds.md; games/worlds.js and its parts): gate the
   game as it is played. The rules of a line are Star by Star's, and its gate
   holds them.

   In Node, with no page:
     1. The stories: a thing for each line; no key a plain keyboard lacks;
        nothing the word filter stops; each line and closing text as
        art/worlds/sources.json has it, with a page it was read in; and a
        second reading, dated. The index is what the worlds' files make.
     2. Saturn's rings have their gaps where the measures put them, and moons
        go in their order; what is kept joins across devices.
   With BASE_URL, in a browser:
     3. A page brings no world until one is wanted. One that does not come
        is said, and another is ready.
     4. A whole story, from the start screen to the end card: the profile
        keeps it, its picture shows on the page, and Next begins the next.
     5. A wrong key: the end card says how many lines are clear.
     6. By ear: each line as it comes, and the name at the end.
     7. Every line whole and in view at 320, 390, and 1440, with a phone's
        keyboard up too.
     8. Less motion: the sky stands still, and every thing is there.
     9. The press on Start waits for no picture; the pictures are made once,
        and the round's end makes none again; the last key is answered in no
        more time than any other.
    10. Flashing (WCAG 2.3.1, lib/flash.mjs): two in any second at most, and
        no case at two with more than a fifth of a part near a third.
          FLASH=all npm run world-by-world      every world, size, and speed
          FLASH="sun 390 610 130" npm run world-by-world

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-world-by-world.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { pictureOf as stageOf } from "./lib/stage-picture.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const mod = (p) => import(pathToFileURL(resolve(ROOT, "src/assets/js", p)).href);
const { STORIES } = await mod("games/worlds-lines.js"), I = await mod("games/worlds-index.js"), { blockedIn } = await mod("engine/wordfilter.js"), { spot, pictureOf } = await mod("games/moon-walk.js"), READ = JSON.parse(readFileSync(resolve(ROOT, "art/worlds/sources.json"), "utf8")), ORDER = Object.keys(I.COUNTS);

console.log("1. The stories");
for (const s of STORIES) {
  const { scene, trip, walk } = await mod(`games/worlds/${s.con}.js`), all = s.lines.map((l) => l[1]).join(" "), src = READ.worlds[s.con] || { lines: [], after: {} };
  const typed = /^[A-Za-z0-9 .,:'?-]+$/.test(all), same = src.lines.length === s.lines.length && s.lines.every((l, i) => src.lines[i].text === l[1]) && src.after.text === s.after, read = [...src.lines, src.after].every((l) => l.from && l.from.split(" ").every((k) => READ.works[k] && /^https:/.test(READ.works[k].url))), stopped = blockedIn(all.toLowerCase().split(/[^a-z']+/).filter(Boolean));
  const long = s.lines.filter((l) => l[1].length > 70).length, things = walk ? walk.stills.length === s.lines.length && walk.stills.every((v, i) => existsSync(resolve(ROOT, `src${pictureOf(s.con, i + 1)}`)) && walk.homes.some((m) => spot(v, m).near)) : trip ? trip.length === s.lines.length && trip.every((v, i) => !i || v.at > trip[i - 1].at) : scene.things.length === s.lines.length && scene.things.every((v) => v.skin != null || v.ring || v.moon || v.moons || v.draw || v.plate);
  chk(typed && same && read && things && !long && !/[\u2013\u2014]/.test(all + s.after) && !(stopped && stopped.length), `${I.NAMES[s.con]}: ${s.lines.length} lines, each with its thing and the page it was read in`, JSON.stringify({ typed, same, read, things, long, stopped }));
}
const joined = spawnSync(process.execPath, [resolve(ROOT, "art/worlds/index.mjs"), "--check"], { encoding: "utf8" });
chk(joined.status === 0, "the index and the stories are what the worlds' own files make", (joined.stdout + joined.stderr).trim().slice(0, 240));
chk(/reader who had not written/.test(READ.second), "the stories had a second reading, and the date is written down");

console.log("\n2. The pictures, and what is kept");
{
  const { scene } = await mod("games/worlds/saturn.js"), solid = (q) => (scene.ringAt(q) || [0])[0], G = 60250;
  chk(solid(100000 / G) > 0.6 && solid(130000 / G) > 0.5 && solid(120000 / G) < 0.3 && solid(133590 / G) < 0.1 && solid(145000 / G) === 0, "Saturn's rings have their gaps where they are", [100000, 120000, 130000, 133590, 145000].map((k) => solid(k / G).toFixed(2)).join(" "));
  const moons = (await Promise.all(ORDER.map((id) => mod(`games/worlds/${id}.js`)))).filter((m) => m.scene).map((m) => m.scene.things.flatMap((v) => (v.moon ? [v] : v.moons || [])).sort((a, b) => a.orbit[0] - b.orbit[0]));
  chk(moons.every((l) => l.every((m, i) => !i || (Math.abs(m.orbit[2]) > Math.abs(l[i - 1].orbit[2])))), "the moons stand in their order, and the farther are the slower");
  chk(/worldbyworld: mergeFound/.test(readFileSync(resolve(ROOT, "src/assets/js/sync/merge.js"), "utf8")), "what was found joins across devices");
}

if (B) {
  const browser = await chromium.launch();
  const open = async (view, world, extra = {}) => {
    const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block", ...extra }), p = await ctx.newPage(); p.errors = []; p.on("pageerror", (e) => p.errors.push(e.message));
    await p.goto(`${B}/practice/world-by-world/${world ? `?world=${world}` : ""}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 }); return p;
  };
  const begin = async (p) => { await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 }); };
  const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
  const line = async (p, slip) => { const s = await snap(p); if (s.done) return false; if (slip) await p.keyboard.type("#"); await p.keyboard.type(s.text.slice(s.at), { delay: 2 }); return true; };

  const ends = async (view, scheme, world, slips, then) => {
    const w = view.width, story = STORIES.find((s) => s.con === world), of = story.lines.length, p = await open(view, world, { colorScheme: scheme }), heard = [];
    await p.exposeFunction("__heard", (t) => { if (t && heard.at(-1) !== t) heard.push(t); }); await p.evaluate(() => { const l = document.getElementById("gx-live"); new MutationObserver(() => window.__heard(l.textContent.trim())).observe(l, { childList: true, subtree: true, characterData: true }); });
    const label = await p.textContent("#game-start"); await begin(p); for (let i = 0; i < of; i++) { await line(p, i < slips); await p.waitForTimeout(i < 2 ? 1300 : 60); } await p.waitForTimeout(1200);
    const tale = await p.evaluate(() => { const t = document.querySelector(".gx-sbs__tale"), b = document.querySelector(".gx-sbs__on").getBoundingClientRect(); return { shown: !t.hidden, name: t.querySelector(".gx-sbs__name").textContent, bottom: b.bottom <= innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }; }), s = await snap(p);
    chk(/Start with/.test(label) && s.done && tale.shown && tale.bottom && tale.wide, `4. ${w}: ${tale.name} is whole, with its words under it`, JSON.stringify(tale));
    chk(heard.some((t) => t.includes(story.lines[1][1])) && heard.some((t) => t.includes("is whole")), `6. ${w}: the lines are said as they come, and the name at the end`, heard.slice(0, 3).join(" | "));
    await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
    const e = await p.evaluate(async () => ({ state: window.__ttGame.state, title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, next: document.getElementById("gx-next").textContent, found: document.getElementById("wbw-found").textContent, cut: document.documentElement.scrollWidth > innerWidth, out: [...document.querySelectorAll("#gx-end .btn, #gx-end dt, #gx-end dd, #wbw-list button")].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent.trim()), kept: ((await import("/assets/js/profiles.js")).getActive().gameStats || {}).worldbyworld }));
    chk(e.state === "end" && /is whole/.test(e.title) && !e.out.length && !e.cut, `4. ${w}: Enter opens the end card and presses nothing on it; its words fit`, JSON.stringify({ state: e.state, title: e.title, out: e.out }));
    chk(e.stats.includes(`${of - slips} of ${of}`), `5. ${w}: the end card says how many lines are clear`, e.stats);
    chk(e.kept && e.kept.figures[world] && e.kept.figures[world].n === 1 && e.kept.figures[world].c === of - slips && e.found.startsWith(`1/${ORDER.length}`), `4. ${w}: the profile keeps it, and the page counts it`, JSON.stringify([e.kept, e.found]));
    chk(await p.evaluate((id) => { const all = [...document.querySelectorAll("#wbw-list details")], open = all.filter((d) => d.open); for (const d of all) d.open = true; return open.length === 1 && !!open[0].querySelector(`[data-world="${id}"]`); }, world), `4. ${w}: the list opens at the group of the world just told, and there alone`); await p.locator("#wbw-list").scrollIntoViewIfNeeded(); await p.waitForTimeout(2500);
    const lit = await p.evaluate((id) => [...document.querySelectorAll("#wbw-list [data-world]")].map((b) => { const c = b.firstElementChild, k = document.createElement("canvas"); k.width = k.height = 40; k.getContext("2d").drawImage(c, 0, 0, 40, 40); const d = k.getContext("2d").getImageData(0, 0, 40, 40).data; let most = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) most = Math.max(most, d[i], d[i + 1]); return [b.dataset.world === id, most]; }), world);
    chk(lit.length === ORDER.length && lit.every(([mine, most]) => (mine ? most > 150 : most > 20 && most < 110)), `4. ${w}: the world found shows its picture, and the others are dark`, JSON.stringify(lit));
    await p.click("#gx-next"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 15000 }).catch(() => {}); const n = await snap(p); chk(n.state === "play" && n.id === then, `4. ${w}: Next begins the next world`, `${e.next}: ${n.id}`);
    chk(!p.errors.length, `4. ${w}: no error`, p.errors.join(" | ")); await p.context().close();
  };

  const fits = async (view) => {
    const bad = []; for (const st of STORIES) {
      const p = await open(view, st.con, { reducedMotion: "reduce" }); await p.evaluate(() => { window.__ttGameRate = 4; }); await begin(p);
      for (let i = 0; i < st.lines.length; i++) { const r = await p.evaluate(() => { const out = []; for (const s of [".gx-sbs__now", ".gx-sbs__next"]) { const e = document.querySelector(s); if (!e.offsetParent) continue; const b = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 || b.bottom > innerHeight + 0.5 || b.left < 0) out.push(s); } const h = document.getElementById("gx-stage").clientHeight; if (h < 90) out.push(`sky ${h}`); return out; }); if (r.length) bad.push(`${st.con} ${i + 1} ${r.join(" ")}`); await line(p); }
      await p.context().close();
    }
    chk(!bad.length, `7. ${view.width} by ${view.height}: every line of every story is whole and in view`, bad.slice(0, 5).join(", "));
  };

  /* A walk whose pictures do not come: the story goes on without them. */
  const lost = async () => {
    const p = await open({ width: 390, height: 844 }, "poles"); await p.route(/img\/moon\/poles-[2-9]/, (v) => v.abort()); await begin(p); await line(p); await line(p); await p.waitForTimeout(900); const sky = await p.evaluate(() => { const c = document.querySelectorAll("#gx-stage canvas")[1], k = document.createElement("canvas"); k.width = 30; k.height = 30; k.getContext("2d").drawImage(c, 0, 0, 30, 30); return [...k.getContext("2d").getImageData(0, 0, 30, 12).data].filter((v, i) => i % 4 === 0).reduce((a, v) => a + v, 0) / 360; }); while (await line(p)) await p.waitForTimeout(30); await p.waitForTimeout(400); const s = await snap(p);
    chk(s.done && s.clears.length === 10 && sky < 40 && !p.errors.length, "3. a walk whose pictures do not come is told to its end, over a dark ground", `${Math.round(sky)} ${p.errors.join()}`); await p.context().close();
  };
  const still = async () => {
    const p = await open({ width: 390, height: 844 }, "saturn", { reducedMotion: "reduce" }); await begin(p); await p.waitForFunction(() => !window.__ttGame.snapshot().left, null, { timeout: 30000 }); await line(p); await p.waitForTimeout(300);
    const look = () => p.evaluate(() => [...document.querySelectorAll("#gx-stage canvas")].map((c) => { const k = document.createElement("canvas"); k.width = 60; k.height = 100; k.getContext("2d").drawImage(c, 0, 0, 60, 100); return k.toDataURL(); }).join());
    let a = await look(); await p.waitForTimeout(700); chk(a === await look(), "8. With less motion the sky stands still after a line"); let moved = 0; for (let i = 1; i < 10; i++) { await line(p); await p.waitForTimeout(80); const b = await look(); if (b !== a) moved++; a = b; }
    chk((await snap(p)).done && moved === 9 && !p.errors.length, "8. and each line still brings its thing", `${moved} ${p.errors.join()}`); await p.context().close();
  };

  const fetched = async () => {
    const files = async (what) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), got = []; let shut = ""; p.on("request", (q) => { const m = q.url().match(/worlds\/(\w+)\.js/); if (m) got.push(m[1]); if (/worlds-lines\.js/.test(q.url())) got.push("ALL"); }); await p.route(/worlds\/\w+\.js/, (v) => (shut && new RegExp(shut).test(v.request().url()) ? v.abort() : v.continue())); await p.goto(`${B}/practice/world-by-world/?world=mars`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); return what({ p, got, shut: (v) => { shut = v; } }).finally(() => ctx.close()); };
    const said = (p) => p.evaluate(() => (document.body.innerText.match(/[^\n]*did not load[^\n]*/) || [""])[0]);
    await files(async ({ p, got }) => { await p.waitForTimeout(500); const before = got.join(); await begin(p); chk(before === "" && got.join() === "mars", "3. a page brings no world until one is wanted, and then that one alone", `${before} | ${got.join()}`); });
    await files(async ({ p, shut }) => { shut("worlds/"); await p.click("#game-start"); await p.waitForTimeout(1500); const t = await said(p), state = await p.evaluate(() => window.__ttGame.state); shut(""); await begin(p); chk(/Check your connection/.test(t) && state === "start" && (await snap(p)).id === "mars", "3. with none to be had it says what to do, and Start works once the connection is back", JSON.stringify({ t, state })); });
  };

  /* A slow phone, four times slower than this machine, with its keyboard up. */
  const quick = async (world) => {
    const p = await open({ width: 390, height: 500 }, world), cdp = await p.context().newCDPSession(p);
    const press = await p.evaluate(() => { document.getElementById("game-start").click(); return window.__ttGame.snapshot().made; }); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 30000 }); await p.waitForFunction(() => !window.__ttGame.snapshot().left, null, { timeout: 60000 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    /* From each key to the frame after it, as the page's own clock has it. */
    await p.evaluate(() => { window.__keys = []; document.addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => setTimeout(() => window.__keys.push(performance.now() - t), 0)); }, true); });
    for (let i = 0, of = STORIES.find((v) => v.con === world).lines.length; i < of; i++) { const s = await snap(p), t = s.text.slice(s.at); for (const c of i > of - 3 || i === 0 ? t : [t]) { if (c.length > 1) await p.keyboard.type(c, { delay: 2 }); else { await p.keyboard.press(c === " " ? "Space" : c); await p.waitForTimeout(45); } } }
    await p.waitForTimeout(1500); const s = await snap(p), k = await p.evaluate(() => window.__keys), rest = k.slice(-61, -1).sort((a, b) => a - b), mid = rest[Math.floor(rest.length / 2)], end = k.at(-1);
    chk(!press && s.made === 1 && s.done, `9. ${world}: the press on Start waits for no picture, and they are made once, the round's end with them`, JSON.stringify({ press, made: s.made }));
    chk(end < Math.max(140, mid * 3), `9. ${world}: the last key is answered as quickly as any other, on a slow phone`, `${Math.round(end)} ms, where most take ${Math.round(mid)}`); await p.context().close();
  };

  const flash = async (what) => {
    const slow = / slow$/.test(what), [world, w, h, wpm] = what.split(" ").map((v, i) => (i ? Number(v) : v)), p = await open({ width: w, height: h + 100 }, world), z = 8;
    const r = await p.evaluate(async ([world, w, h, wpm, z, base, src, pic, slow]) => {
      if (slow) window.__ttSlowShow = 4; else window.__ttFullShow = true;
      const seen = (0, eval)(`(${pic})`), counter = (0, eval)(`(${src})`), { createWorld } = await import(`${base}worlds-scene.js`), { story, scene, sky: own } = await import(`${base}worlds/${world}.js`), box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:9999`; document.body.append(box);
      const sky = own ? own(box, {}) : createWorld(box, scene), cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true }), n = counter(cw, ch, z); sky.resize(w, h); sky.work(1e6); await sky.ready;
      let t = 0, due = 0.5, tail = 0, frames = 0, seed = 7, i = 0, at = 0; const gap = 12 / wpm, rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, lines = story.lines.map((l) => l[1].length);
      while (tail < 20) {
        t += 1 / 60; if (i >= lines.length) tail += 1 / 60; else while (t >= due && i < lines.length) { due += gap * (0.75 + rand() * 0.5); if (++at === lines[i]) { sky.done(true); i++; at = 0; } else sky.come(at / lines[i]); }
        sky.step(1 / 60); x.clearRect(0, 0, cw, ch); seen(box, x, 1 / z); n.see(x.getImageData(0, 0, cw, ch).data, t); if (++frames % 120 === 0) await new Promise((d) => setTimeout(d));
      }
      return { ...n.sum(t), calm: sky.calm };
    }, [world, w, h, wpm, z, `${B}/assets/js/games/`, counter.toString(), stageOf.toString(), slow]);
    const near = (v) => v.most > 2 || (v.most === 2 && v.next > 0.2);
    chk(!near(r.light) && !near(r.red) && r.calm === (slow ? 4 : 0), `10. ${world}, ${w} by ${h}, ${wpm} wpm: ${Math.max(r.light.most, r.red.most)} flashes at most in a second, ${slow ? "on a slow device" : "with nothing left out"}`, `${r.light.next} of a part goes through one more, at ${r.light.at} s; red ${r.red.most}, ${r.red.next}${slow || !r.calm ? "" : "; THE SKY WAS LIGHTENED"}`); await p.context().close();
  };
  const SIZES = [[390, 400], [390, 610], [768, 700], [1280, 640], [1440, 640]], ALL = ORDER.flatMap((c) => SIZES.flatMap(([w, h]) => [25, 60, 130, 180].map((s) => `${c} ${w} ${h} ${s}`))).concat(ORDER.flatMap((c) => ["390 610 60", "390 610 180", "1440 640 130"].map((v) => `${c} ${v} slow`))), FLASHES = !process.env.FLASH ? ["saturn 1440 640 180", "uranus 390 610 130", "io 390 610 60", "outward 390 610 180", "heights 1440 640 180", "saturn 390 610 130 slow"] : process.env.FLASH === "all" ? ALL : process.env.FLASH.split(",");

  console.log("\nIn a browser");
  const jobs = [...(process.env.FLASH ? [] : [fetched, () => ends({ width: 1440, height: 900 }, "dark", "sun", 0, "mercury"), () => ends({ width: 390, height: 844 }, "light", "saturn", 2, "enceladus"), () => fits({ width: 390, height: 460 }), () => fits({ width: 320, height: 568 }), () => fits({ width: 1440, height: 900 }), still, lost]), ...FLASHES.map((f) => () => flash(f))];
  const one = async (j) => { try { await j(); } catch (e) { chk(false, "a part of the gate ran to its end", e.message.split("\n")[0]); } };
  await Promise.all(Array.from({ length: Number(process.env.JOBS) || 3 }, async () => { for (let j; (j = jobs.shift());) await one(j); }));
  /* By themselves, since they are timed. */
  if (!process.env.FLASH) for (const id of ["saturn", "mercury", "outward", "craters"]) await one(() => quick(id));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
