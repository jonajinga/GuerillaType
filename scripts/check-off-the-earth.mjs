#!/usr/bin/env node
/* Off the Earth (plans/off-the-earth.md; games/off-the-earth.js and its
   parts): gate the game as it is played. The rules of a line are Star by
   Star's, and its gate holds them.

   In Node, with no page:
     1. Each chapter: a scene and a page for each line, in the order of their
        years; no key a plain keyboard lacks; nothing the word filter stops;
        everyone a line, a caption, or a light names has a page; a second
        reading, dated. Every picture a scene asks for is there.
   With BASE_URL, in a browser:
     2. Each chapter whole, from the start screen to the end card. The profile
        keeps it, and the next is offered.
     3. The line for the dead: no key sounds, a wrong key is not marked or
        counted, its time is not in the speed, and the next line waits until
        every name has been seen, with less motion too.
     4. By ear: each line, every name, and the end.
     5. Every line whole and in view at 320, 390, and 1440, with a phone's
        keyboard up too.
     6. Less motion: each scene stands still, and is there at once.
     7. A chapter or a picture that does not come.
     8. The last key is answered in no more time than any other, on a slow
        phone.
     9. Flashing (WCAG 2.3.1, lib/flash.mjs): two in any second at most, and
        no case at two with more than a fifth of a part near a third.
          FLASH=all npm run off-the-earth
          FLASH="first 390 610 130" npm run off-the-earth

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-off-the-earth.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readFileSync, existsSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const mod = (p) => import(pathToFileURL(resolve(ROOT, "src/assets/js", p)).href);
const { NAMES, COUNTS, ORDER } = await mod("games/off-the-earth.js"), { pictureOf } = await mod("games/off-the-earth-sky.js"), { blockedIn } = await mod("engine/wordfilter.js"), READ = JSON.parse(readFileSync(resolve(ROOT, "art/off-the-earth/sources.json"), "utf8")), CH = {};
const file = (n) => resolve(ROOT, `src${pictureOf(n).replace(/^https?:\/\/[^/]+/, "")}`), each = (s) => s.split(/,? and |, /).filter(Boolean);

console.log("1. The chapters");
/* Pictures of every chapter share one folder: a name used twice paints over another chapter's. */
{ const art = (f) => import(pathToFileURL(resolve(ROOT, "art/off-the-earth", f)).href), names = [...Object.keys((await art("grounds.mjs")).GROUNDS), ...Object.keys((await art("grounds-two.mjs")).GROUNDS), ...Object.keys((await art("models.mjs")).SPRITES), ...Object.keys((await art("models-two.mjs")).TWO)], twice = names.filter((n, k) => names.indexOf(n) !== k); chk(!twice.length, "no two pictures have one name", twice.join(" ")); }
for (const id of ORDER) {
  const c = CH[id] = await mod(`games/off-the-earth/${id}.js`), { story, scenes, REMEMBERED } = c, lines = story.lines.map((l) => l[1]), all = lines.join(" "), src = READ.chapters[id], bad = [];
  if (lines.length !== COUNTS[id] || scenes.length !== lines.length || src.lines.length !== lines.length) bad.push(`${lines.length} lines, ${scenes.length} scenes, ${src.lines.length} pages`);
  if (!/^[A-Za-z0-9 .,:'-]+$/.test(all) || /[\u2013\u2014]/.test(all + story.after)) bad.push("a key a plain keyboard lacks");
  lines.forEach((t, i) => { if (t.length > 70) bad.push(`line ${i + 1} is ${t.length} long`); if (!src.lines[i] || src.lines[i].text !== t) bad.push(`line ${i + 1} is not as it was read`); });
  for (const v of [...src.lines, ...src.people, ...src.remembered]) for (const k of v.from.split(" ")) if (!READ.works[k] || !/^https:\/\/[\w.]+\.gov\//.test(READ.works[k].url)) bad.push(`no page for "${v.text || v.name}"`);
  const stopped = blockedIn(all.toLowerCase().split(/[^a-z']+/).filter(Boolean)); if (stopped && stopped.length) bad.push(`the word filter stops ${stopped}`);
  chk(!bad.length, `${NAMES[id]}: ${lines.length} lines, each with its scene and the page it was read in`, bad.join("; "));
  const years = scenes.filter((s) => !s.lights).map((s) => s.year); chk(years.every((y, i) => !i || y >= years[i - 1]), `${NAMES[id]}: the scenes go by their years`);
  /* A person is known by the last word of a name. */
  const known = new Set(src.people.flatMap((p) => each(p.name)).map((v) => v.split(" ").at(-1))), named = [...new Set([...`${all} ${scenes.map((s) => s.who).join(". ")}`.matchAll(/\b[A-Z][a-z]+ ([A-Z][a-z]+)\b/g)].map((m) => m[1]))].filter((v) => /^[A-Z]/.test(v) && !known.has(v) && !/^(Moon|Earth|Strelka)$/.test(v));
  chk(!named.length, `${NAMES[id]}: everyone a line or a caption names has a page`, named.join(", "));
  chk(JSON.stringify(src.remembered.flatMap((p) => each(p.name))) === JSON.stringify(REMEMBERED), `${NAMES[id]}: the ${REMEMBERED.length} names of the dead are those that were read, in their order`);
  const pics = [...new Set(scenes.flatMap((s) => [s.ground, ...(s.globe ? ["globe"] : []), ...s.parts.map((q) => q.of)]))].filter((v) => v !== "stars" && v !== "room"), gone = pics.filter((v) => !existsSync(file(v)));
  chk(!gone.length, `${NAMES[id]}: its ${pics.length} pictures are there`, gone.join(", "));
}
const { CHAPTER_LINES } = await mod("engine/achievements.js"); chk(ORDER.every((id) => CHAPTER_LINES[id] === COUNTS[id] - CH[id].scenes.filter((s) => s.lights).length), "the achievement for a clear chapter asks for as many lines as can be clear", JSON.stringify(CHAPTER_LINES));
chk(/read again .* by a reader who had not written it/.test(READ.second), "the chapters had a second reading, and the date is written down");
chk(/offtheearth: mergeFound/.test(readFileSync(resolve(ROOT, "src/assets/js/sync/merge.js"), "utf8")), "what was told joins across devices");

if (B) {
  const browser = await chromium.launch(), told = (id) => {
  const { story, scenes, REMEMBERED } = CH[id], texts = story.lines.map((l) => l[1]), of = texts.length, quiet = scenes.findIndex((s) => s.lights);
  const open = async (view, extra = {}) => { const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block", ...extra }), p = await ctx.newPage(); p.errors = []; p.on("pageerror", (e) => p.errors.push(e.message)); await p.goto(`${B}/practice/off-the-earth/?chapter=${id}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 }); return p; };
  const begin = async (p) => { await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 }); };
  const snap = (p) => p.evaluate(() => window.__ttGame.snapshot()), free = (p) => p.waitForFunction(() => !window.__ttGame.snapshot().waits, null, { timeout: 15000 });
  const line = async (p, slip) => { await free(p); const s = await snap(p); if (s.done) return false; if (slip) await p.keyboard.type("#"); await p.keyboard.type(s.text.slice(s.at), { delay: 2 }); return true; };

  const ends = async (view, scheme, slips) => {
    const w = view.width, p = await open(view, { colorScheme: scheme }), heard = [];
    await p.exposeFunction("__heard", (t) => { if (t && heard.at(-1) !== t) heard.push(t); }); await p.evaluate(() => { const l = document.getElementById("gx-live"); new MutationObserver(() => window.__heard(l.textContent.trim())).observe(l, { childList: true, subtree: true, characterData: true }); });
    await begin(p); for (let i = 0; i < quiet; i++) { await line(p, i < slips); await p.waitForTimeout(i < 2 ? 1300 : 60); }
    /* The names. */
    const marks = () => p.evaluate(() => document.querySelectorAll("#gx-stage .is-bad, .gx-sbs .is-bad, [data-bad]").length), before = await snap(p), t0 = Date.now(), m0 = await marks(); await p.keyboard.type("#zq9"); const odd = await snap(p), m1 = await marks(); await p.waitForTimeout(1200); await p.keyboard.type(texts[quiet], { delay: 2 }); const held = await snap(p); await p.keyboard.type("Two"); const still = await snap(p); await free(p); const took = Date.now() - t0, on = await snap(p);
    chk(odd.at === 0 && odd.slips === before.slips && m1 === m0, `3. ${w}: a wrong key does nothing on the line for the dead`, JSON.stringify([odd.at, before.slips, odd.slips, m0, m1]));
    chk(held.waits && held.line === quiet + 1 && still.at === 0 && on.line === quiet + 1 && on.at === 0 && took > (4 + REMEMBERED.length * 0.24) * 700 && took < 11000, `3. ${w}: the next line waits until every name has been seen, and no key is lost to it`, `${took} ms`);
    chk(Math.abs(on.typedMs - before.typedMs) < 400, `3. ${w}: its time is not in the speed`, `${Math.round(on.typedMs - before.typedMs)} ms`);
    for (let i = quiet + 1; i < of; i++) await line(p); await p.waitForTimeout(1200);
    const tale = await p.evaluate(() => { const t = document.querySelector(".gx-sbs__tale"), b = document.querySelector(".gx-sbs__on").getBoundingClientRect(); return { shown: !t.hidden, name: t.querySelector(".gx-sbs__name").textContent, bottom: b.bottom <= innerHeight, wide: document.documentElement.scrollWidth <= innerWidth }; }), s = await snap(p);
    chk(s.done && tale.shown && tale.bottom && tale.wide, `2. ${w}: the chapter is told, with its words under it`, JSON.stringify(tale));
    chk(heard.some((t) => t.includes(texts[1])) && heard.some((t) => REMEMBERED.every((n) => t.includes(n))) && heard.some((t) => t.includes(story.after)), `4. ${w}: the lines are said as they come, then every name, and the end`, heard.slice(0, 2).join(" | "));
    await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
    const e = await p.evaluate(async () => ({ state: window.__ttGame.state, title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, next: document.getElementById("gx-next").textContent, list: [...document.querySelectorAll("#oe-list img")].filter((x) => x.complete && !x.naturalWidth).length, cut: document.documentElement.scrollWidth > innerWidth, out: [...document.querySelectorAll("#gx-end .btn, #gx-end dt, #gx-end dd")].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent.trim()), kept: ((await import("/assets/js/profiles.js")).getActive().gameStats || {}).offtheearth }));
    chk(e.state === "end" && e.title.includes(NAMES[id]) && !e.out.length && !e.cut, `2. ${w}: Enter opens the end card; its words fit`, JSON.stringify({ state: e.state, title: e.title, out: e.out }));
    chk(e.stats.includes(`${of - 1 - slips} of ${of - 1}`), `2. ${w}: it says how many lines are clear, and the line for the dead is not one of them`, e.stats);
    chk(e.next === (ORDER.length > 1 ? `Next: ${NAMES[ORDER[(ORDER.indexOf(id) + 1) % ORDER.length]]}` : e.next), `2. ${w}: the next chapter is offered`, e.next);
    chk(e.kept && e.kept.figures[id] && e.kept.figures[id].n === 1 && e.kept.figures[id].c === of - 1 - slips, `2. ${w}: the profile keeps it`, JSON.stringify(e.kept)); chk(!p.errors.length, `2. ${w}: no error`, p.errors.join(" | ")); await p.context().close();
  };

  /* No key of the line for the dead makes a sound, and those of others do. */
  const silent = async () => {
    const p = await open({ width: 390, height: 844 }); await p.evaluate(() => { window.__notes = 0; for (const C of [OscillatorNode, AudioBufferSourceNode]) { const was = C.prototype.start; C.prototype.start = function (...a) { window.__notes++; return was.apply(this, a); }; } }); await begin(p);
    const notes = () => p.evaluate(() => window.__notes); for (let i = 0; i < quiet; i++) await line(p); await p.waitForTimeout(400); const a = await notes(); await p.keyboard.type("#"); await p.keyboard.type(texts[quiet], { delay: 5 }); await p.waitForTimeout(300); const b = await notes(); await line(p); await p.waitForTimeout(300); const c = await notes();
    chk(a > quiet && b === a && c > b, "3. no key sounds on the line for the dead", `${a}, ${b}, ${c}`); await p.context().close();
  };

  const fits = async (view) => {
    const bad = [], p = await open(view, { reducedMotion: "reduce" }); await begin(p);
    for (let i = 0; i < of; i++) { await free(p); const r = await p.evaluate(() => { const out = []; for (const s of [".gx-sbs__now", ".gx-sbs__next"]) { const e = document.querySelector(s); if (!e.offsetParent) continue; const b = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 || b.bottom > innerHeight + 0.5 || b.left < 0) out.push(s); } const h = document.getElementById("gx-stage").clientHeight; if (h < 90) out.push(`stage ${h}`); return out; }); if (r.length) bad.push(`${i + 1} ${r.join(" ")}`); await line(p); }
    chk(!bad.length, `5. ${view.width} by ${view.height}: every line is whole and in view`, bad.slice(0, 5).join(", ")); await p.context().close();
  };

  const LOOK = () => [...document.querySelectorAll("#gx-stage canvas")].map((c) => { const k = document.createElement("canvas"); k.width = 60; k.height = 100; k.getContext("2d").drawImage(c, 0, 0, 60, 100); return k.toDataURL(); }).join();
  const still = async () => {
    const p = await open({ width: 390, height: 844 }, { reducedMotion: "reduce" }), calm = () => p.waitForFunction(() => !window.__ttGame.snapshot().left, null, { timeout: 30000 }); await begin(p); await calm(); await p.waitForTimeout(200);
    let a = await p.evaluate(LOOK), moved = 0; await p.waitForTimeout(600); chk(a === await p.evaluate(LOOK), "6. with less motion a scene stands still");
    for (let i = 1; i < of; i++) { await line(p); if (i === quiet + 1) { const h = await p.evaluate(LOOK); chk(h === a, "6. and the names stay while the next line waits"); await free(p); } await calm(); await p.waitForTimeout(120); const b = await p.evaluate(LOOK); if (b !== a) moved++; a = b; }
    chk(moved === of - 1 && !p.errors.length, "6. and each line brings its own", `${moved} of ${of - 1} ${p.errors.join()}`); await p.context().close();
  };

  const lost = async () => {
    const p = await open({ width: 390, height: 844 }); await p.route(/off-the-earth\/[\w-]+\.webp/, (v) => v.abort()); await begin(p); while (await line(p)) await p.waitForTimeout(30); const s = await snap(p); chk(s.done && s.clears.length === of && !p.errors.length, "7. a chapter whose pictures do not come is told to its end", p.errors.join()); await p.context().close();
    const q = await open({ width: 390, height: 844 }); let shut = true; await q.route(/off-the-earth\/\w+\.js/, (v) => (shut ? v.abort() : v.continue())); await q.click("#game-start"); await q.waitForTimeout(1500); const t = await q.evaluate(() => (document.body.innerText.match(/[^\n]*did not load[^\n]*/) || [""])[0]), state = await q.evaluate(() => window.__ttGame.state); shut = false; await begin(q); chk(/Check your connection/.test(t) && state === "start", "7. a chapter that does not come is said, and Start works once the connection is back", JSON.stringify({ t, state })); await q.context().close();
  };

  /* A slow phone, four times slower than this machine, with its keyboard up. */
  const quick = async () => {
    const p = await open({ width: 390, height: 500 }), cdp = await p.context().newCDPSession(p); await begin(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.evaluate(() => { window.__keys = []; document.addEventListener("keydown", () => { const t = performance.now(); requestAnimationFrame(() => setTimeout(() => window.__keys.push(performance.now() - t), 0)); }, true); });
    for (let i = 0; i < of; i++) { await free(p); const s = await snap(p), t = s.text.slice(s.at); for (const c of i > of - 3 || i === 0 ? t : [t]) { if (c.length > 1) await p.keyboard.type(c, { delay: 2 }); else { await p.keyboard.press(c === " " ? "Space" : c); await p.waitForTimeout(45); } } }
    await p.waitForTimeout(1500); const s = await snap(p), k = await p.evaluate(() => window.__keys), rest = k.slice(-61, -1).sort((a, b) => a - b), mid = rest[Math.floor(rest.length / 2)], end = k.at(-1); chk(s.done && end < Math.max(140, mid * 3), "8. the last key is answered as quickly as any other, on a slow phone", `${Math.round(end)} ms, where most take ${Math.round(mid)}`); await p.context().close();
  };

  return { ends, silent, fits, still, lost, quick };
  };
  const open = async (view) => { const ctx = await browser.newContext({ viewport: view, serviceWorkers: "block" }), p = await ctx.newPage(); await p.goto(`${B}/practice/off-the-earth/`, { waitUntil: "load" }); return p; };
  const flash = async (what) => {
    const [ch, w, h, wpm] = what.split(" ").map((v, i) => (i ? Number(v) : v)), p = await open({ width: w, height: h + 100 }), z = 8;
    const r = await p.evaluate(async ([ch, w, h, wpm, z, base, src]) => {
      window.__ttFullShow = true;
      const count = (0, eval)(`(${src})`), { createStage, pictureOf } = await import(`${base}off-the-earth-sky.js`), chapter = await import(`${base}off-the-earth/${ch}.js`), box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:9999`; document.body.append(box);
      const sky = createStage(box, chapter, { src: pictureOf }), cw = Math.round(w / z), chh = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = chh; const x = c.getContext("2d", { willReadFrequently: true }), n = count(cw, chh, z); sky.resize(w, h); await sky.ready;
      let t = 0, due = 0.5, tail = 0, frames = 0, seed = 7, i = 0, at = 0; const gap = 12 / wpm, rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, lines = chapter.story.lines.map((l) => l[1].length);
      while (tail < 12) {
        t += 1 / 60; if (i >= lines.length) tail += 1 / 60; else while (t >= due && i < lines.length) { due += gap * (0.75 + rand() * 0.5); if (++at === lines[i]) { sky.done(true); i++; at = 0; } else sky.come(at / lines[i]); }
        sky.step(1 / 60); for (const v of sky.canvases) x.drawImage(v, 0, 0, cw, chh); n.see(x.getImageData(0, 0, cw, chh).data, t); if (++frames % 120 === 0) await new Promise((d) => setTimeout(d));
      }
      return n.sum(t);
    }, [ch, w, h, wpm, z, `${B}/assets/js/games/`, counter.toString()]), near = (v) => v.most > 2 || (v.most === 2 && v.next > 0.2);
    chk(!near(r.light) && !near(r.red), `9. ${ch}, ${w} by ${h}, ${wpm} wpm: ${Math.max(r.light.most, r.red.most)} flashes at most in a second`, `${r.light.next} of a part goes through one more, at ${r.light.at} s; red ${r.red.most}, ${r.red.next}`); await p.context().close();
  };
  const SIZES = [[390, 400], [390, 610], [768, 700], [1280, 640], [1440, 640]], ALL = ORDER.flatMap((c) => SIZES.flatMap(([w, h]) => [25, 60, 130, 180].map((s) => `${c} ${w} ${h} ${s}`))), FLASHES = !process.env.FLASH ? ["first 390 610 130", "first 1440 640 180", "moon 390 610 180", "moon 1440 640 130"] : process.env.FLASH === "all" ? ALL : process.env.FLASH.split(",");

  console.log("\nIn a browser");
  const jobs = [...(process.env.FLASH ? [] : [...ORDER.flatMap((id, i) => { const c = told(id); return [() => c.ends(i % 2 ? { width: 390, height: 844 } : { width: 1440, height: 900 }, i % 2 ? "light" : "dark", i % 2 ? 2 : 0), () => c.fits({ width: 390, height: 460 }), () => c.fits({ width: 320, height: 568 }), () => c.fits({ width: 1440, height: 900 }), c.still, ...(i ? [] : [() => c.ends({ width: 390, height: 844 }, "light", 2), c.silent, c.lost])]; })]), ...FLASHES.map((f) => () => flash(f))], one = async (j) => { try { await j(); } catch (e) { chk(false, "a part of the gate ran to its end", e.message.split("\n")[0]); } };
  await Promise.all(Array.from({ length: Number(process.env.JOBS) || 3 }, async () => { for (let j; (j = jobs.shift());) await one(j); }));
  /* By itself, since it is timed. */
  if (!process.env.FLASH) for (const id of ORDER) await one(told(id).quick);
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
