#!/usr/bin/env node
/* Endless, the fourth mode of Fireworks (games/fireworks-rules.js,
   games/fireworks-more.js, games/fireworks.js; plans/games.md, section 6).

   In Node:
     1. The rules: a part is a minute, a rest of eight seconds follows, the
        places take turns, and each part is a little faster. Clean
        words bring people, waiting and duds send them home, an empty hill
        ends the show, and a show that is stopped keeps what was held.
     2. The balance, with a scripted typist: a show lasts about as long at
        every pace, longer from an easier pace, and shorter with more slips.
     3. The sentences: within the game's limits, and none twice until all
        of a place's have been used.
   In a page (BASE_URL):
     4. The start screen offers Endless, by its name, with both bests.
     5. A show: the crowd on the bank follows the number, the rest names the
        next place and pace and takes no keys, and the place changes.
     6. The two bests are kept apart, each marked when it is beaten, and
        shown on the start screen, over the round, on Games, and in Stats.
        A show stopped by the player counts.
     7. Twenty minutes on a fast clock: a frame's work and the memory at
        the end are what they were near the start.
     8. With reduced motion nothing flies or slides, and the crowd still
        changes. A screen reader hears the rest, the crowd, and the end.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-fireworks-endless.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const R = await mod("src/assets/js/games/fireworks-rules.js");
const M = await mod("src/assets/js/games/fireworks-more.js"), { ENDLESS_PLACES, MORE_LINES } = M;
const { FINALE_WORDS } = await mod("src/assets/js/games/fireworks-lines.js");
const { lastedText, lastedSpoken } = await mod("src/assets/js/games/lasted.js");
const { blockedIn } = await mod("src/assets/js/engine/wordfilter.js");
const { mulberry32 } = await mod("src/assets/js/util/rng.js");
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];

function begin(pace, seed = 1) {
  const log = [], g = R.show({ pace, rand: mulberry32(seed), places: ENDLESS_PLACES, finale: FINALE_WORDS, on: (k, o) => log.push([k, o]) });
  g.start();
  return { g, s: g.state, log };
}
const want = (s) => (s.gap ? " " : s.words[s.wi] ? s.words[s.wi].text[s.ci] : null);
/* A typist at `wpm`, one slip in 1/err, each put right with Backspace. */
function play({ pace, wpm = pace, err = 1 / 30, seed = 1, most = 3600, aim = 8 }) {
  const { g, s, log } = begin(pace, seed), hand = mulberry32(seed * 31 + 7), key = 12 / wpm;
  let at = 0.8;
  while (s.phase !== "end" && s.typed < most) {
    g.advance(1 / 30);
    if (s.phase !== "acts") { at = s.t + 0.5; continue; }
    if (s.volley >= aim) g.setOff();
    while (at <= s.t && s.phase === "acts" && want(s) != null) {
      const w = want(s);
      if (hand() < err) { g.key(w === "q" ? "z" : "q"); g.backspace(); at += key * 2.6; continue; }
      g.key(w); at += key * (0.62 + 0.76 * hand());
    }
  }
  return { s, log };
}

console.log("\n## 1. The rules");
{
  const { s, log } = play({ pace: 50, err: 0, most: 420 });
  const rests = log.filter(([k]) => k === "rest").map(([, o]) => o), parts = log.filter(([k]) => k === "part").map(([, o]) => o);
  chk(parts.every((p, i) => p.place === ENDLESS_PLACES[i % ENDLESS_PLACES.length].id) && ENDLESS_PLACES.length === 22 && Array.from({ length: 20 }, (_, i) => M.routeFrom("moon", mulberry32(i + 1)).map((q) => q.id)).every((r, i, all) => r[0] === "moon" && new Set(r).size === 22 && (!i || r.join() !== all[i - 1].join())) && rests.every((r) => r.s === 8), "the twenty-two places take turns, the chosen one first and the rest in an order of its own, with eight seconds between", parts.map((p) => p.place).join());
  chk(parts.slice(0, 4).map((p) => p.pace).join() === "50,52,54,56", "each part is 4% of the first pace faster", parts.map((p) => p.pace).join());
  chk(s.part >= 6 && s.typed / (s.part - 1) > 55 && s.typed / (s.part - 1) < 75, "a part is a minute of typing, to the end of its line", (s.typed / (s.part - 1)).toFixed(1));
  chk(!s.shells.length && s.bestVolley >= 8, "no shell is earned, whatever the volley");
  const a = begin(50), first = [...a.s.words[0].text];
  a.g.advance(5); const still = a.s.crowd;
  for (const c of first) a.g.key(c);
  const up = a.s.crowd; a.g.advance(1); const down = a.s.crowd;
  a.g.key(" "); a.g.key("#"); a.g.backspace(); for (const c of a.s.words[1].text) a.g.key(c);
  chk(still === 60 && up > 60 && down < up && a.s.crowd < down && a.s.duds === 1, "the crowd waits for the first key, a clean word brings people, and time and a dud send them home", [still, up, down, a.s.crowd].map((n) => n.toFixed(2)).join(", "));
  for (let i = 0; i < 30 * 200 && a.s.phase !== "end"; i++) a.g.advance(1 / 30);
  chk(a.s.phase === "end" && a.s.crowd === 0 && a.log.some(([k]) => k === "home") && a.s.typed < 70, "with nobody typing the hill empties, and the show is over", a.s.typed.toFixed(1));
  const b = begin(40); for (const c of [...b.s.words[0].text]) b.g.key(c);
  const held = b.s.held; b.g.stop();
  chk(held > 0 && b.s.score === held && b.s.held === 0, "stopped by the player, what was held is scored");
  const c = play({ pace: 60, err: 0, most: 62 }); let g2 = begin(60);
  while (g2.s.phase !== "rest") { g2.g.advance(0.15); const w = want(g2.s); if (w) g2.g.key(w); }
  const line = g2.s.line, right = g2.s.right;
  chk(c.s.typed >= 60 && g2.g.key(line[0]) === "ignore" && g2.s.right === right && g2.g.fuse() > 0.9 && g2.s.volley === 0, "a rest takes no keys, shows the line to come, and leaves nothing hanging");
  chk(lastedText(532) === "8:52" && lastedText(3849) === "1:04:09" && lastedText(5) === "0:05" && lastedSpoken(3661) === "1 hour 1 minute 1 second", "a time reads as a clock, and is said in words");
}

console.log("\n## 2. The balance");
{
  const N = 24, long = (o) => med(Array.from({ length: N }, (_, i) => play({ ...o, seed: i + 1 }).s.typed)) / 60;
  const rows = [15, 25, 40, 70, 100, 130].map((wpm) => ({ wpm, own: long({ pace: wpm }), easy: long({ pace: Math.max(15, Math.round(wpm * 0.8)), wpm }), poor: long({ pace: Math.max(15, Math.round(wpm * 0.8)), wpm, err: 1 / 15 }) }));
  for (const r of rows) console.log(`        ${String(r.wpm).padStart(3)} wpm: ${r.own.toFixed(1)} min from their own pace, ${r.easy.toFixed(1)} from four fifths of it, ${r.poor.toFixed(1)} with twice the slips`);
  chk(rows.every((r) => r.own >= 5 && r.own <= 14), "from a person's own pace a show lasts 5 to 14 minutes, at every speed", rows.map((r) => r.own.toFixed(1)).join());
  const easy = rows.filter((r) => r.wpm > 18);
  chk(easy.every((r) => r.easy > r.own * 1.4 && r.poor < r.easy * 0.6), "an easier pace is a longer show, and more slips a shorter one");
}

console.log("\n## 3. The sentences");
{
  { const said = ENDLESS_PLACES.map((p) => R.called(p.name)); chk(["the harbor", "the Moon", "Mars", "over Jupiter", "under the reef", "Saturn's rings", "Neptune", "on a comet", "the star cloud"].every((v) => said.includes(v)) && !said.some((v) => /^the (over|under|on|the|saturn|neptune)/i.test(v)), "each place is said as a person would say it", said.join("; ")); }
  const all = ENDLESS_PLACES.flatMap((p) => p.lines);
  chk(Object.values(MORE_LINES).every((l) => l.length === 80) && ENDLESS_PLACES.every((p) => p.lines.length >= 42) && new Set(all).size === all.length, "eighty more for each of the first three, forty-two at least for each place, and none twice", all.length);
  chk(!all.some((t) => !/^[A-Z][A-Za-z ]+\.$/.test(t) || t.split(" ").length < 5 || t.split(" ").length > 9 || t.length > 52), "each is five to nine words of letters and one period, 52 characters at the most");
  chk(!all.some((t) => blockedIn(t).length), "the word filter passes them all");
  const { log, s } = play({ pace: 100, wpm: 118, err: 0, most: 20 * 60 }), seen = log.filter(([k]) => k === "line").map(([, o]) => o.text);
  chk(s.typed >= 1190 && new Set(seen).size === seen.length, "in twenty minutes at 118 wpm no line comes twice", `${seen.length} lines`);
}

if (!B) { console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch({ args: ["--js-flags=--expose-gc", "--enable-precise-memory-info"] });
const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
const KEY = "fireworks-endless";
async function open({ view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", stats = null } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await p.goto(`${B}/practice/fireworks/`, { waitUntil: "load" });
  await p.evaluate((m) => {
    localStorage.clear();
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: { gamePace: { "fireworks-endless": 40 } }, settings: {}, sessions: [], gameStats: { rounds: m ? m.rounds : 0, totalCaught: 0, byMode: m ? { "fireworks-endless": m } : {} } }]));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, stats);
  await p.goto(`${B}/practice/fireworks/?mode=endless`, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  return { ctx, p, errors };
}
/* A typist inside the page: `wpm` in the game's own time, `slip` one key in
   that many, setting off at eight. Stops itself when the round does. */
const typist = (p, { wpm = 60, rate = 1, slip = 0 } = {}) => p.evaluate(([wpm, rate, slip]) => {
  window.__ttGameRate = rate; window.__gtLive = window.__gtLive || [];
  if (!window.__gtSay) { window.__gtSay = new MutationObserver((recs) => { for (const x of recs) for (const n of x.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent.trim()); }); window.__gtSay.observe(document.getElementById("gx-live"), { childList: true, subtree: true }); }
  const box = document.getElementById("game-input"), send = (key) => box.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  let due = -1, keys = 0; window.__gtTyping = true;
  const tick = () => {
    if (!window.__gtTyping || window.__ttGame.state !== "play") { window.__gtTyping = false; return; }
    let s = window.__ttGame.snapshot();
    if (due < 0 || s.phase !== "acts") due = s.typed;   // the clock waits for the first key
    while (due <= s.typed && s.phase === "acts" && s.word) {
      if (s.err != null) send("Backspace");
      else if (slip && ++keys % slip === 0) send("#");
      else send(s.gap ? " " : s.word[s.at]);
      due += 12 / wpm; s = window.__ttGame.snapshot();
      if (s.volley >= 8) { send("Enter"); s = window.__ttGame.snapshot(); }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, [wpm, rate, slip]);
const go = async (p, mobile) => { if (mobile) await p.tap("#game-start"); else await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 }); };
const until = (p, fn, ms = 20000) => p.waitForFunction(fn, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
const card = (p) => p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, big: document.getElementById("gx-end-score").textContent.trim(), stats: Object.fromEntries([...document.querySelectorAll("#gx-end-stats > div")].map((d) => [d.querySelector("dt").textContent, d.querySelector("dd").textContent])), best: document.getElementById("gx-end-best").textContent.replace(/\s+/g, " ").trim(), marked: [...document.querySelectorAll("#gx-end-best .is-new")].map((e) => e.textContent), shells: document.querySelectorAll(".gx-shell").length, wide: document.documentElement.scrollWidth > innerWidth }));
const kept = (p) => p.evaluate((k) => ((JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0].gameStats || {}).byMode || {})[k] || {}, KEY);
async function stopShow(p) { await p.evaluate(() => { window.__gtTyping = false; }); await p.keyboard.press("Escape"); await p.locator("button:visible", { hasText: "End round" }).click(); await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 8000 }); await p.waitForTimeout(900); }

/* As the game says a place in a sentence. */
const called = (n) => (n === "Mars" ? n : n.startsWith("The ") ? `the ${n.slice(4)}` : `the ${n.toLowerCase()}`);
const jobs = {
  async start() {
    console.log("\n## 4, 6. The start screen, and the two bests");
    for (const [view, mobile] of [[{ width: 390, height: 844 }, true], [{ width: 1440, height: 900 }, false]]) {
      const { ctx, p, errors } = await open({ view, mobile, stats: { highScore: 48210, bestSeconds: 532, rounds: 3, lastPlayedAt: "2026-12-20T10:00:00.000Z" } });
      const s = await p.evaluate(() => { const b = document.querySelector('[data-gx-mode="endless"]'), r = b.getBoundingClientRect(); return { n: document.querySelectorAll("[data-gx-mode]").length, on: b.getAttribute("aria-pressed"), text: b.textContent.replace(/\s+/g, " ").trim(), seen: [...b.querySelectorAll(".gx-mode__best *")].length, cut: [...document.querySelectorAll("[data-gx-mode]")].filter((x) => x.scrollWidth > x.clientWidth + 1).length, h: r.height, pace: !document.getElementById("gx-pace").hidden, wide: document.documentElement.scrollWidth > innerWidth }; });
      chk(s.n === 2 && s.on === "true" && /^Endless/.test(s.text) && /longest show 8:52/.test(s.text) && /personal best 48,210/.test(s.text) && s.pace && !s.cut && s.h >= 44 && !s.wide, `${view.width} px: Endless is the second choice, by its name, with its longest show and its highest score`, JSON.stringify(s));
      const row = () => p.evaluate(() => { const now = document.getElementById("gx-now"); return { keys: [...document.querySelectorAll("[data-gx-mode]")].map((b) => { const l = b.querySelector(".gx-mode__label").getBoundingClientRect(), v = b.querySelector("svg"); return { name: b.querySelector(".gx-mode__label").textContent, tip: b.dataset.tip, icon: v ? Math.round(v.getBoundingClientRect().width) : 0, seen: l.width > 2, h: b.getBoundingClientRect().height }; }), now: now.innerText.replace(/\s+/g, " ").trim(), quiet: now.getAttribute("aria-hidden"), cut: now.scrollWidth > now.clientWidth + 1 }; });
      const r1 = await row();
      chk(r1.keys.map((k) => k.name).join() === "Show,Endless" && r1.keys.every((k) => k.icon >= 24 && !k.seen && k.tip === k.name && k.h >= 56), `${view.width} px: each show is an icon, named to a screen reader and in a tooltip`, JSON.stringify(r1.keys));
      chk(r1.now === "Endless Best 48,210 Longest 8:52" && r1.quiet === "true" && !r1.cut, `${view.width} px: the chosen one's name and both bests stand under the row`, JSON.stringify(r1));
      await p[mobile ? "tap" : "click"]('[data-gx-mode="show"]');
      const r2 = await row();
      chk(r2.now === "Show", `${view.width} px: another choice changes the line, and says no best before there is one`, r2.now);
      if (!mobile) {
        await p.goto(`${B}/games/`, { waitUntil: "load" });
        const tile = await p.evaluate(() => document.querySelector('[data-game-top="fireworks"]').textContent);
        chk(tile === "Best 48,210, longest 8:52", "the tile on Games shows both", tile);
      }
      chk(!errors.length, `${view.width} px: no console errors`, errors.join(" | "));
      await ctx.close();
    }
    const M = await mod("src/assets/js/sync/merge.js").catch(() => ({}));
    const src = (await import("node:fs")).readFileSync(resolve(ROOT, "src/assets/js/sync/merge.js"), "utf8");
    chk(!!M && /e\.bestSeconds = max\(x\.bestSeconds, y\.bestSeconds\)/.test(src), "two devices keep the longer of their longest shows");
  },
  async show() {
    console.log("\n## 5. A show");
    const { ctx, p, errors } = await open({ view: { width: 390, height: 844 }, mobile: true, scheme: "dark" });
    await go(p, true);
    const s0 = await snap(p);
    await typist(p, { wpm: 60, rate: 6 });
    await until(p, () => window.__ttGame.snapshot().typed > 25);
    const s1 = await snap(p), hud = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-hud]")].map((d) => [d.dataset.hud, d.querySelector("dd").textContent])));
    chk(s0.crowd === 60 && s1.crowd > 60 && /^0:\d\d$/.test(hud.time) && Number(hud.crowd) >= 60 && Number(hud.score.replace(/,/g, "")) > 0, "clean typing over the pace fills the bank; the bar over the round shows the time, the crowd, and the score", JSON.stringify({ crowd: s1.crowd, hud }));
    chk(Math.abs(s1.people - Math.ceil(s1.crowd / 2)) <= 4, "one figure stands for each two people", `${s1.people} figures, ${s1.crowd.toFixed(0)} people`);
    chk(await until(p, () => window.__ttGame.snapshot().phase === "rest"), "a rest comes after a minute");
    await p.evaluate(() => { window.__ttGameRate = 1; });
    const r = await p.evaluate(() => ({ s: window.__ttGame.snapshot(), title: document.querySelector('[data-fw="title"]').textContent, on: document.querySelector('[data-fw="title"]').classList.contains("is-on"), line: document.querySelector('[data-fw="now"]').textContent, held: document.querySelector(".gx-fw__held").textContent.replace(/\s+/g, " ") }));
    chk(r.on && new RegExp(`^Next, ${called(r.s.name)}`).test(r.title) && r.s.place !== "square" && /The pace rises to \d+ wpm/.test(r.title) && r.line.length > 15 && /Rest your hands/.test(r.held) && /\d s/.test(r.held), "it names the next place and the pace, and shows the first line to come", JSON.stringify([r.title, r.line, r.held]));
    await p.keyboard.type(r.line.slice(0, 3)); const r2 = await snap(p);
    chk(r2.right === r.s.right && r2.at === 0, "keys pressed in the rest do nothing");
    await p.evaluate(() => { window.__ttGameRate = 6; });
    await until(p, () => window.__ttGame.snapshot().phase === "acts"); const s2 = await snap(p);
    chk(s2.place === r.s.place && s2.seen === s2.place && s2.part === 2 && s2.partPace > s1.partPace, "then the sky is that place's, and the pace has risen", JSON.stringify([s2.place, s2.partPace]));
    /* Nobody types: the bank empties and the show is over. */
    await p.evaluate(() => { window.__gtTyping = false; window.__ttGameRate = 12; });
    chk(await until(p, () => window.__ttGame.state === "end", 30000), "with nobody typing the crowd goes home, and the show ends by itself");
    await p.waitForTimeout(900);
    const c = await card(p), k = await kept(p);
    chk(/^\d+:\d\d$/.test(c.big) && c.stats.Score && c.stats.Parts === "2" && / to /.test(c.stats.Pace) && c.shells === 0 && !c.wide, "the card says how long it lasted, the score, the parts, and the pace at the start and end", JSON.stringify(c));
    chk(k.bestSeconds > 60 && k.highScore > 0 && k.rounds === 1, "both bests are kept", JSON.stringify(k));
    const said = await p.evaluate(() => window.__gtLive.join(" / "));
    chk(new RegExp(`Rest\\. Part 2 is ${called(r.s.name)}, at \\d+ wpm\\. \\d+ are watching\\.`).test(said) && /People are leaving\. \d+ left\./.test(said) && /It lasted \d+ minute/.test(said), "a screen reader hears the rest, the crowd leaving, and how long it lasted", said.slice(-300));
    chk(!errors.length, "no console errors", errors.join(" | "));
    await ctx.close();
  },
  async bests() {
    console.log("\n## 6. Each best by itself, in a show that is stopped");
    const cases = [["the longest show alone", { highScore: 9e6, bestSeconds: 5, rounds: 2 }, "Your longest show", 1, /^Longest show\. The last was 0:05\./], ["the highest score alone", { highScore: 10, bestSeconds: 3000, rounds: 2 }, "Your highest score", 1, /^Highest score\. The last was 10\./], ["both", { highScore: 10, bestSeconds: 5, rounds: 2 }, "Your longest show and highest score", 2, /^Longest/]];
    for (const [name, stats, title, marks, words] of cases) {
      const { ctx, p, errors } = await open({ stats });
      await go(p); const hud = await p.evaluate(() => document.getElementById("gx-hud-best").textContent);
      await typist(p, { wpm: 60, rate: 6 });
      await until(p, () => window.__ttGame.snapshot().typed > 12); await stopShow(p);
      const c = await card(p), k = await kept(p);
      chk(c.title === title && c.marked.length === marks && words.test(c.marked[0]) && k.bestSeconds === Math.max(stats.bestSeconds, k.bestSeconds) && k.highScore >= stats.highScore && k.rounds === 3 && hud === `${lastedText(stats.bestSeconds)}, ${stats.highScore.toLocaleString("en-US")}`, `${name}: marked as such, and the other is left as it was`, JSON.stringify({ title: c.title, best: c.best, hud, k }));
      if (marks === 2) {
        await p.goto(`${B}/stats/#games`, { waitUntil: "load" });
        await p.waitForSelector("#game-stats-root table", { state: "attached", timeout: 15000 }).catch(() => {});
        const t = await p.evaluate((k) => { const r = document.querySelector(`tr[data-mode="${k}"]`); return r && [...r.closest("table").querySelectorAll("thead th")].map((h) => h.textContent).join("|") + " / " + [...r.children].map((x) => x.textContent).join("|"); }, KEY);
        chk(!!t && /Best score\|Longest\|Rounds/.test(t) && t.includes(`|${lastedText(k.bestSeconds)}|3|`), "Stats has a column for each", t);
      }
      chk(!errors.length, "no console errors", errors.join(" | "));
      await ctx.close();
    }
  },
  async still() {
    console.log("\n## 8. Reduced motion");
    const { ctx, p, errors } = await open({ reduced: true });
    await go(p); await typist(p, { wpm: 60, rate: 6 }); let flying = 0;
    for (let i = 0; i < 12; i++) { await p.waitForTimeout(250); const s = await snap(p); flying += s.flying; }
    const s = await snap(p); await p.evaluate(() => { window.__gtTyping = false; window.__ttGameRate = 12; }); await p.waitForTimeout(1500); const t = await snap(p);
    chk(flying === 0 && s.people === Math.ceil(Math.ceil(s.crowd) / 2) && t.people < s.people, "nothing flies, and the crowd changes at once with the number", JSON.stringify([s.people, s.crowd, t.people, t.crowd]));
    chk(!errors.length, "no console errors", errors.join(" | "));
    await ctx.close();
  },
};
/* ONLY=long or ONLY=short runs one half, while working on it. */
const ONLY = process.env.ONLY || "";
if (ONLY !== "long") {
  await Promise.all([jobs.start(), jobs.show()]);
  await Promise.all([jobs.bests(), jobs.still()]);
}

if (ONLY !== "short") {
  console.log("\n## 7. Twenty minutes, alone");
  /* A typist over the pace, so the bank stays full; 20 times as fast. */
  const { ctx, p, errors } = await open({ view: { width: 390, height: 844 }, mobile: true });
  await go(p, true); await typist(p, { wpm: 100, rate: 20 });
  const look = async (min) => {
    const ok = await until(p, `window.__ttGame.snapshot().typed > ${min * 60} || window.__ttGame.state !== "play"`, 90000);
    await p.evaluate(() => window.__ttGame.resetCosts()); await p.waitForTimeout(2500);
    return p.evaluate((ok) => { const c = window.__ttGame.frameCosts().sort((a, b) => a - b); if (window.gc) { window.gc(); window.gc(); } const s = window.__ttGame.snapshot(); return { ok, state: window.__ttGame.state, typed: Math.round(s.typed), part: s.part, half: +c[c.length >> 1].toFixed(2), most: +c[Math.floor(c.length * 0.95)].toFixed(2), frames: c.length, mb: +(performance.memory.usedJSHeapSize / 1048576).toFixed(2), nodes: document.querySelectorAll("*").length }; }, ok);
  };
  /* The first part and the twenty-first, both at the place chosen: one place
     costs more to draw than another, and this is about time, not places. */
  /* The memory is held to the same 18 minutes once every place has been seen:
     in the first round each new place adds its own drawing and sentences,
     and a reading in the first seconds came before twenty-one of the twenty-two had
     loaded, so it told of the places and not of what a long show keeps. */
  const a = await look(0.2), round = await look(17), b = await look(20.1), late = await look(35);
  chk(a.state === "play" && b.state === "play" && b.typed >= 1200 && b.part >= 18, "the show is still going after twenty minutes", JSON.stringify([a, b]));
  chk(b.most <= Math.max(4, a.most * 1.5) && b.half <= Math.max(2, a.half * 1.5), "a frame's work at the end is what it was near the start", `median ${a.half} and ${b.half} ms, 95th ${a.most} and ${b.most} ms`);
  chk(round.part > ENDLESS_PLACES.length && late.state === "play" && late.mb - round.mb < 4 && late.nodes - a.nodes < 60, "with every place seen, the memory held grows by less than 4 MB in 18 minutes, and the page by no more than a line", `${round.mb} and ${late.mb} MB, ${a.nodes} and ${late.nodes} elements`);
  chk(b.mb - a.mb < 6, "and the places themselves add little", `${a.mb} and ${b.mb} MB`);
  chk(!errors.length, "no console errors", errors.join(" | "));
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
