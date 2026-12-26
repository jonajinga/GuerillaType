#!/usr/bin/env node
/* Typing Race's road (games/course/road.js; plans/games-art.md): what it must
   hold in every place, in both themes, on a phone and a wide screen.

     A. Nothing flashes more than twice in a second, by the one counter
        (scripts/lib/flash.mjs), the race run whole at three speeds: slow,
        with the land sharp; as its blur comes in; and fast. The wide screen
        is won by a little and the phone's is lost by a little, the other car
        driving on while the player comes to the line, since the
        line with both cars at it is where the most happens. One speed was
        not enough: at 130 wpm it kept to three, and at 55 it made six.
     B. A key reaches its paint in 40 ms at the median, and in under 100 at the
        slowest twentieth, on a phone's page slowed four times; the median
        frame is a 60 fps frame. A case over its limit is run twice more and judged by the middle one.
     C. The start screen shows one car and one place, each a picture that opens
        the others; a choice closes its row, and the race is run by it. The
        pictures in a closed row load when it opens.
     D. The road loads when a race starts, and not before.
     E. With less motion the land stands still between two views.
     F. On a low stage, a phone held sideways with a keyboard up, both cars are
        whole and clear of the line that shows the way, by their own paint, with
        the tallest hat there is and at the top of a hop: at 844 by 390 and 667
        by 375 with the site's keys at 100 and 140 percent, and at every height
        from 56 to 300 px.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run race-road   (PLACES=city)
   A sweep of the flashing alone, after a change to the scene:
     SWEEP=768x1024,1440x900 WPM=20,75,100,180 npm run race-road   (DARK=1 for the dark theme)
   `room` is how much of a part goes through one flash more; a quarter is
   over the line. */
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import GAMES from "../src/_data/games.js";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), RACE = GAMES.find((g) => g.id === "race"), ALL = RACE.picks.list.map((p) => p.id), PLACES = process.env.PLACES ? process.env.PLACES.split(",") : ALL;
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const browser = await chromium.launch();
async function open({ width = 390, height = 844, dark = false, calm = false, phone = width < 700 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: dark ? "dark" : "light", reducedMotion: calm ? "reduce" : "no-preference", serviceWorkers: "block" }), p = await ctx.newPage(), errors = [], asked = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200))); p.on("request", (r) => asked.push(r.url()));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  await p.goto(`${B}/practice/race/?mode=pro`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame);
  return { ctx, p, errors, asked };
}
const go = async (p, place) => { await p.click('[data-gx-fold="gx-picks"]'); await p.click(`[data-gx-pick="${place}"]`); await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 15000 }); };
const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());

console.log("\nC, D. the pictures, and when the road loads");
{
  const { ctx, p, errors, asked } = await open();
  await p.waitForTimeout(500);
  /* The page's first car, the one the address asks for, and a place. All of
     them at once made the page's largest picture late on a phone. */
  const early = asked.filter((u) => /\/games\/race-[\w-]+\.webp/.test(u)).map((u) => u.split("/").pop());
  chk(early.length > 0 && early.length <= 3, "the pictures of a closed row are not asked for", early.join(" "));
  await p.click('[data-gx-fold="gx-picks"]'); await p.waitForTimeout(700);
  const s = await p.evaluate(() => ({ all: document.querySelectorAll("[data-gx-pick] img").length, on: document.querySelectorAll('[data-gx-pick][aria-pressed="true"]').length, whole: [...document.querySelectorAll("[data-gx-pick] img")].every((i) => i.naturalWidth > 0), side: document.documentElement.scrollWidth <= innerWidth }));
  chk(s.all === 5 && s.on === 1 && s.whole && s.side, "five places, one chosen", JSON.stringify(s));
  const fold = (id) => p.evaluate((id) => { const b = document.querySelector(`[data-gx-fold="${id}"]`), row = document.getElementById(id), on = row.querySelector('[aria-pressed="true"]'); return { open: b.getAttribute("aria-expanded") === "true" && !row.hidden, name: b.querySelector(".gx-fold__name").textContent, same: b.querySelector("img").getAttribute("src") === on.querySelector("img").getAttribute("src"), drawn: b.querySelector("img").naturalWidth > 0, tall: b.getBoundingClientRect().height, here: document.activeElement === b }; }, id);
  await p.click('[data-gx-fold="gx-picks"]');
  const was = [await fold("gx-modes"), await fold("gx-picks")];
  chk(was.every((x) => !x.open && x.same && x.drawn && x.tall >= 44) && was[0].name === "100 wpm", "one car and one place show, and their rows are closed", JSON.stringify(was));
  await p.click('[data-gx-fold="gx-picks"]'); await p.click('[data-gx-fold="gx-modes"]');
  const both = [await fold("gx-modes"), await fold("gx-picks")]; await p.click('[data-gx-mode="hard"]'); await p.waitForTimeout(80); const then = await fold("gx-modes");
  chk(both[0].open && !both[1].open && !then.open && then.here && then.name === "80 wpm" && then.same, "one row opens at a time, and a choice closes it and shows", JSON.stringify([both.map((x) => x.open), then]));
  chk(!asked.some((u) => /\/games\/course\//.test(u)), "no part of the road is asked for before Start");
  await go(p, "desert");
  chk((await snap(p)).place === "desert" && asked.some((u) => /\/games\/course\/road\.js/.test(u)), "the race is run in the place that was pressed");
  chk(!errors.length, "no page error", errors.join(" | ")); await ctx.close();
}

console.log("\nA. flashing");
const flash = async (place, view, wpm) => {
  const { ctx, p, errors } = await open(view); await p.evaluate(() => { window.requestAnimationFrame = ((real) => (f) => (window.__hold ? 0 : real(f)))(window.requestAnimationFrame.bind(window)); });
  await go(p, place);
  const out = await p.evaluate(async ({ src, place, dark, wpm, near }) => {
    window.__hold = true; const make = new Function(`return (${src})`)();
    const { createRoad } = await import("/assets/js/games/course/road.js"), { ownFigure } = await import("/assets/js/games/own-figure.js"), at = document.getElementById("gx-stage"), w = at.clientWidth, h = at.clientHeight, box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;visibility:hidden`; document.body.append(box);
    const N = 110, road = createRoad(box, { place, dark, chars: N, rival: { id: "fox" }, own: { id: "gate", who: "gorilla", figureOf: await ownFigure() } }); road.resize(w, h, 1); await new Promise((r) => setTimeout(r, 500));
    const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true }), n = make(cw, ch, z); let at0 = 0, f = 0, won = 0, home = false;
    for (; f < 60 * 75 && won < 80; f++) {
      const t = f / 60, theirs = Math.min(N, (t * wpm * near * 5) / 60), you = won ? at0 : Math.min(N, Math.floor((t * wpm * 5) / 60));
      if (you > at0) { at0 = you; if (you % 23 === 0) road.wrong(); road.key(you); if (you % 6 === 0) road.word(true); }
      if (theirs >= N && you < N && !home) { home = true; road.rivalHome(); }
      if (won || you >= N) { if (!won) (home ? road.arrive() : road.win()); won++; }
      road.step(1 / 60, { you, rival: theirs }); x.drawImage(road.whole(undefined, 1), 0, 0, cw, ch); n.see(x.getImageData(0, 0, cw, ch).data, t);
    }
    return n.sum(f / 60);
  }, { src: counter.toString(), place, dark: !!view.dark, wpm, near: view.dark ? 1.06 : 0.94 });
  /* A case at two must also have room to spare: a fifth, where a quarter is the line. */
  chk((out.light.most < 2 || (out.light.most === 2 && out.light.next <= 0.2)) && out.red.most <= 2 && !errors.length, `${place}, ${view.width} px, ${view.dark ? "dark, lost" : "light, won"}, ${wpm} wpm: at most two flashes in a second`, `light ${out.light.most}, red ${out.red.most}; room ${out.light.most < 2 ? "ample" : out.light.next} at ${out.light.at} s ${errors.join(" ")}`); await ctx.close();
};
/* Three at a time, on any machine: the count is by the race's own clock. */
const SWEEP = (process.env.SWEEP || "").split(",").filter(Boolean).map((q) => q.split("x").map(Number)), views = SWEEP.length ? SWEEP.map(([width, height]) => ({ width, height, dark: !!process.env.DARK })) : [{ width: 1280, height: 800 }, { width: 390, height: 844, dark: true }], speeds = (process.env.WPM || "42,60,130").split(",").map(Number);
{ const jobs = PLACES.flatMap((place) => speeds.flatMap((wpm) => views.map((view) => [place, view, wpm])));
  /* Four that went over once, each with a tall screen: open country at speed,
     and lit windows and dark pines at an ordinary one. */
  if (!SWEEP.length) for (const [place, wpm] of [["coast", 180], ["pass", 180], ["city", 55], ["snow", 55]]) if (PLACES.includes(place)) jobs.push([place, { width: 768, height: 1024 }, wpm]);
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await flash(...j); })); }
if (SWEEP.length) { await browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

console.log("\nB. a key and its paint");
const speed = async (place) => {
  const { ctx, p } = await open(); await go(p, place); const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.evaluate(() => { window.__late = []; window.__gap = []; addEventListener("keydown", (e) => { const at = e.timeStamp; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => window.__late.push(performance.now() - at); m.port2.postMessage(0); }); }, true); let l = 0; const f = (t) => { if (l) window.__gap.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  let due = Date.now(); for (let i = 0; i < 60; i++) { const s = await p.evaluate(() => window.__ttGame.snapshot().next); if (!s) break; await p.keyboard.press(s === " " ? "Space" : s); due += 133; await p.waitForTimeout(Math.max(1, due - Date.now())); }
  const r = await p.evaluate(() => { const q = (a, k) => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * k)]; return { median: q(window.__late, 0.5), slow: q(window.__late, 0.95), frame: q(window.__gap, 0.5) }; }); await ctx.close(); return r;
};
for (const place of PLACES) {
  const runs = [await speed(place)]; const good = (r) => r.median <= 40 && r.slow < 100 && r.frame <= 17.5; if (!good(runs[0])) runs.push(await speed(place), await speed(place));
  const mid = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[runs.length >> 1], r = { median: mid("median"), slow: mid("slow"), frame: mid("frame") };
  chk(good(r), `${place}: a key reaches its paint in time`, `median ${r.median.toFixed(1)}, slowest twentieth ${r.slow.toFixed(1)}, frame ${r.frame.toFixed(1)} ms; ${runs.length} run${runs.length > 1 ? "s" : ""}`);
}

console.log("\nE. less motion");
{
  const { ctx, p, errors } = await open({ calm: true }); await go(p, "coast");
  const at = () => p.evaluate(() => { const e = document.querySelectorAll(".gx-race__road > div"); return [...e].map((x) => x.style.transform).filter((t) => /translate3d\(-?\d/.test(t)).slice(0, 3).join(); });
  const seen = []; for (let i = 0; i < 6; i++) { const s = await snap(p); await p.keyboard.type(s.text.slice(s.cursor, s.cursor + 2), { delay: 20 }); await p.waitForTimeout(120); seen.push(await at()); }
  chk(new Set(seen).size <= 2 && !errors.length, "the land does not slide under a car that moves", `${new Set(seen).size} views; ${errors.join(" ")}`); await ctx.close();
}

console.log("\nF. a low stage");
{
  /* The rows a car is painted on, by the frame of its film that shows, and the
     line's own box: 4 to 46 units of the 56 its sheet is tall. */
  const read = `(host) => {
    const at = host.getBoundingClientRect(), line = host.querySelector(".gx-race__line").getBoundingClientRect(), u = line.height / 56, from = line.top + 10 * u, to = line.top + 52 * u, cars = [];
    for (const d of host.querySelectorAll("div")) {
      const r = d.getBoundingClientRect(), pic = d.firstElementChild; if (!pic || !/^(IMG|CANVAS)$/.test(pic.tagName) || !r.height || Math.abs(r.width / r.height - 190 / 164) > 0.02) continue;
      const wide = pic.naturalWidth || pic.width, tall = pic.naturalHeight || pic.height, w = tall * r.width / r.height, i = Math.round((r.left - pic.getBoundingClientRect().left) / r.width), c = document.createElement("canvas"); c.width = Math.floor(w); c.height = tall;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(pic, -Math.round(i * w), 0); const a = g.getImageData(0, 0, c.width, tall).data; let top = -1, foot = -1;
      for (let j = 3; j < a.length; j += 4) if (a[j] > 200) { const y = Math.floor(j / 4 / c.width); if (top < 0) top = y; foot = y; }
      if (top >= 0) cars.push([r.top + (top / tall) * r.height, r.top + (foot / tall) * r.height]);
    }
    return { cars: cars.length, tall: Math.round(at.height), ok: cars.every(([a, b]) => a >= at.top - 0.5 && b <= at.bottom + 0.5 && (b <= from + 1 || a >= to - 1)), rows: cars.map((q) => q.map((y) => Math.round(y - at.top))), line: [Math.round(from - at.top), Math.round(to - at.top)] };
  }`;
  for (const [width, height] of [[844, 390], [667, 375]]) for (const size of [100, 140]) for (const dark of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, colorScheme: dark ? "dark" : "light", serviceWorkers: "block" }), p = await ctx.newPage(); await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await p.addInitScript((size) => { if (localStorage.getItem("tt:profiles")) return; localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: { touchKeysSize: size }, settings: {}, sessions: [], gameStats: { rounds: 0, byMode: {} }, achievements: [] }])); localStorage.setItem("tt:active-profile", JSON.stringify("p_gate")); }, size);
    await p.goto(`${B}/practice/race/?vkbd=1`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame); await p.tap("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 30000 });
    const seen = []; for (let i = 0; i < 12; i++) { const c = (await snap(p)).next; await p.locator(`.vkbd [data-k="${c}"]`).first().tap(); await p.waitForTimeout(60); seen.push(await p.evaluate(`(${read})(document.querySelector(".gx-race__road"))`)); }
    chk(seen.some((s) => s.cars === 2) && seen.every((s) => s.ok), `${width} by ${height}, keys at ${size} percent, ${dark ? "dark" : "light"}: the cars are whole, and clear of the line`, JSON.stringify(seen.find((s) => !s.ok) || seen.at(-1))); await ctx.close();
  }
  const { ctx, p, errors } = await open(); await go(p, "coast");
  const bad = await p.evaluate(async (read) => {
    const v = [...document.querySelectorAll("script[type=module]")].map((s) => s.src.match(/\?v=\d+/)).find(Boolean)?.[0] || "", J = "/assets/js/";
    const { createRoad } = await import(J + "games/course/road.js" + v), { figureSvgWith } = await import(J + "og/figure.js" + v), { loadDepotItems, outfitSvgLoaded } = await import(J + "og/outfit-lazy.js" + v);
    await loadDepotItems(["head-party"]); const see = eval(read), out = [], own = (id) => ({ id, who: "gorilla", figureOf: (o) => figureSvgWith(outfitSvgLoaded, { who: "gorilla", worn: ["head-party"], ink: "#0c0f13", paper: "#f4ead6", seed: "sky", ...o }) }); let n = 0;
    for (const h of [56, 62, 70, 90, 112, 122, 140, 150, 170, 200, 240, 300]) for (const rival of [{ id: "boar" }, { own: own("gate2"), paint: "#7f97ad" }]) {
      const box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:667px;height:${h}px;overflow:hidden;z-index:99`; document.body.append(box);
      const road = createRoad(box, { place: "coast", chars: 60, rival, own: own("gate1"), low: true }); road.resize(667, h, 1); let most = 0;
      for (let i = 0; i < 60 && most < 2; i++) { await new Promise((r) => setTimeout(r, 50)); road.step(0.016, { you: 4, rival: 2 }); road.draw(); most = see(box).cars; }
      for (let i = 0; i < 26; i++) { if (i % 9 === 0) { road.word(true); road.key(i); } road.step(0.016, { you: 4 + i * 0.1, rival: 2 + i * 0.1 }); road.draw(); const s = see(box); if (!s.ok || s.cars !== 2) { out.push([h, rival.id || "own", s]); break; } }
      n++; box.remove();
    }
    return { n, out };
  }, read);
  chk(bad.n === 24 && !bad.out.length && !errors.length, "from 56 to 300 px tall, with the tallest hat and at the top of a hop", JSON.stringify(bad.out.slice(0, 3)) + errors.join(" ")); await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
