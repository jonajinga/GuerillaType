#!/usr/bin/env node
/* Keep the Fire (plans/games.md, section 6; games/fire.js and its rules,
   scene and lines): gate the game as it is played.

   In Node, with no page:
     1. The rules: a word scatters its creature; one that reaches the
        fire takes its logs; no two things on the ground begin with the
        same key; a letter clears every gnat that carries it; the flare
        clears the light; the Elder is pushed back; a wrong key breaks
        the combo and is not typed.
     2. The cards: each does what it says, no two offered together begin
        with the same letter, and dare comes once a night at most.
     3. The balance, at paces from 15 to 130 with a scripted typist, on a
        wide screen and a phone: at the pace a little over half of nights
        see dawn, a slower typist sees few and a quicker one most, and a
        night lasts what its tab says.
     4. A night never changes with how it is going (decision 5): the
        creatures' speeds are the pace's and the wave's alone.
     5. One at a time: one thing at a time, which waits; nothing is ever
        lost; the slowest typist sees dawn.
     6. The Elder's phrases pass the word filter; the stage colors are
        five and each is 3 to 1 or better on its ground.
   In a browser:
     7. A short night at 1440 and at 390, in both themes, to its end: the
        plates are read whole, never over the fire or one another; the
        cards; the end card; what the profile keeps; no error.
     8. One at a time by ear: each word, each bunch and each card is said.
     9. The frame: under 4 ms of the round's own work at the 95th
        percentile, one night alone; and the clearing's kept picture is
        painted in under a quarter of a second.
    10. Reduced motion: no sparks, the keeper stands still by the fire,
        and the night still plays.
    11. A phone with its keyboard up: the cards and the line in view.
    12. The fire and the place: two pictures on the start screen, each
        named with what is chosen; pressed, one opens its row of four
        fires or four places, each with a name and a picture; a choice
        closes the row and is kept; it is the fire that burns and the
        place it burns in; and Tonight is always in the clearing.
    14. The ways: five picture keys, only the chosen way's name written,
        with the date under Tonight; the way last played opens next
        time; Tonight and the watch play, with their creatures drawn;
        the watch alone offers a choice of words, and a watch on a list
        chosen is drawn from that list and asks for no place on the board.
    15. The places (games/fire-stage.js PLACES): the clearing, the river
        and the snow each paint a picture of their own in under a quarter
        of a second; the clearing is what the stage paints when no place
        is named; snow falls, and not with motion reduced; and at the
        river what wades has rings round its feet.
   And in Node again, before the browser:
    16. One fire kept by several people (games/fire-room-rules.js): a
        scripted party at paces from 15 to 130 sees dawn in most nights
        and not in all, with two seats, with four, and beside seats the
        game plays; the pace matters; and the busiest night is within
        what a night may send.
    13. Tonight and the watch: a date gives one night, and another date
        another; the same keys give the same night; Tonight's balance;
        the watch has no dawn, ends for every typist, draws its light in
        and has wood for three kindlings; the four creatures come only
        in these two ways; and the three older ways are as they were.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-keep-the-fire.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const R = await mod("src/assets/js/games/fire-rules.js");
const { typist } = await mod("src/assets/js/games/fire-typist.js");
const { ELDERS } = await mod("src/assets/js/games/fire-lines.js");
const { cleanWords } = await mod("src/assets/js/games/words.js");
const { paceWeight } = await mod("src/assets/js/games/pace.js");
const { blockedIn } = await mod("src/assets/js/engine/wordfilter.js");
const { mulberry32 } = await mod("src/assets/js/util/rng.js");
const avg = (a) => a.reduce((n, x) => n + x, 0) / Math.max(1, a.length);

const raw = JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"));
const POOL = cleanWords(Array.isArray(raw) ? raw : raw.words);
const BY = Object.fromEntries(["moth", "beetle", "boar", ...Object.keys(R.MORE)].map((k) => [k, POOL.filter((w) => w.length >= R.kindOf(k).letters[0] && w.length <= R.kindOf(k).letters[1])]));
function nightOf({ seed = 1, on = () => {}, ...o }) {
  const rand = mulberry32(seed), recent = [];
  const word = (kind, taken) => { for (let i = 0; i < 60; i++) { const w = BY[kind][Math.floor(rand() * BY[kind].length)]; if (!taken(w) && !recent.includes(w)) { recent.push(w); if (recent.length > 30) recent.shift(); return w; } } return null; };
  return R.night({ pace: 50, ...o, rand, word, elders: ELDERS, on });
}
function play(o, watch = null) {
  const g = nightOf(o), t = typist(g, o.wpm, mulberry32(o.seed * 7 + 1), o);
  while (!g.state.over && g.state.t < 3600) { t(1 / 30); g.step(1 / 30); if (watch) watch(g); }
  return g.state;
}
/* A night with one thing on the ground, put there by hand. */
function bare(o = {}) {
  const log = [], g = nightOf({ on: (k, d) => log.push([k, d]), ...o }), s = g.state;
  while (s.phase !== "wave") g.step(1 / 30);
  s.creatures.length = 0;
  let id = 900;
  const put = (kind, text, p = 0.8, extra = {}) => { const c = { id: ++id, kind, text, done: 0, p, at: id, drift: 0, speed: 0.05, clean: true, typedAt: -9, stop: 0, lit: false, seed: 1, ...extra }; s.creatures.push(c); return c; };
  return { g, s, log, put, type: (t) => [...t].map((c) => g.key(c)) };
}

console.log("\n## 1. The rules");
{
  const a = bare();
  a.put("moth", "oak"); a.put("beetle", "river");
  const w = paceWeight(50);
  chk(a.type("oak").join() === "ok,ok,ok" && a.s.creatures.length === 1 && a.s.score === Math.round(30 * w) && a.s.combo === 1, "a word typed scatters its creature, for 10 points a letter times the pace's weight", a.s.score);
  a.type("ri");
  chk(a.g.key("x") === "bad" && a.s.target.done === 2 && a.s.combo === 0 && a.s.wrong === 1, "a wrong key is counted, not typed, and breaks the combo");
  a.g.back();
  chk(a.s.target.done === 2 && !a.s.slipped, "Backspace takes out the wrong key, and no right letter");
  a.g.back();
  chk(a.s.target.done === 1, "and then the last letter, not the word");
  a.g.letGo();
  chk(!a.s.target && a.s.creatures[0].done === 0, "Enter lets go of the word");
  const b = bare();
  for (const [kind, takes] of [["moth", 1], ["beetle", 1], ["boar", 2]]) { const was = b.s.logs; b.s.creatures.length = 0; b.put(kind, "zebra", 0.0001); b.g.step(1 / 30); chk(was - b.s.logs === takes, `a ${kind} that reaches the fire takes ${takes} ${takes === 1 ? "log" : "logs"}`, `${was} to ${b.s.logs}`); }
  b.s.creatures.length = 0; b.put("moth", "zebra", 0.0001); b.g.step(1 / 30);
  chk(b.s.logs === 0 && b.s.phase === "out", "with no logs left, the fire is out");
  const c = bare();
  c.put("gnats", "", 0.8, { gnats: ["e", "o", "e"], of: 3 }); c.put("gnats", "", 0.8, { gnats: ["e", "u"], of: 2 });
  c.g.key("e");
  chk(c.s.creatures.map((x) => x.gnats.join("")).join() === "o,u" && c.s.scattered === 3, "one letter clears every gnat that carries it, in every bunch");
  const d = bare();
  d.put("moth", "oak", 0.3); d.put("moth", "ivy", 0.95); d.put("elder", "bark over bone", 0.3);
  d.type("flare");
  chk(d.s.creatures.map((x) => x.kind).join() === "moth,elder" && d.s.creatures[0].text === "ivy" && d.s.creatures[1].p > 0.5 && d.s.flares === 0, "the flare scatters what is in the light, and pushes the Elder back");
  const e = bare();
  const el = e.put("elder", "bark over bone", 0.5);
  e.type("bark ");
  const back = el.p; e.type("ov"); e.g.letGo();
  chk(back > 0.55 && el.done === 5, "each word of the Elder's phrase pushes it back, and stays done when let go", JSON.stringify({ back, done: el.done }));
  e.type("ov"); e.g.back(); e.g.back(); e.g.back();
  chk(el.done === 5 && !e.s.target, "Backspace never goes back into a finished word of the phrase", el.done);
  let clash = 0, most = 0;
  const look = (g) => { const keys = g.state.creatures.flatMap((x) => (x.gnats ? [...new Set(x.gnats)].map((k) => k) : [x.text[0] + "*"])); const words = keys.filter((k) => k[1]).map((k) => k[0]); const gn = new Set(keys.filter((k) => !k[1])); if (new Set(words).size !== words.length || words.some((x) => gn.has(x)) || (g.state.flares > 0 && words.includes("f"))) clash++; most = Math.max(most, g.state.creatures.filter((x) => !x.gnats && x.kind !== "elder").length); };
  for (let i = 1; i <= 12; i++) play({ pace: 90, wpm: 80, seed: i, long: true }, look);
  chk(clash === 0, "no two things on the ground begin with the same key, and none with the flare's");
  let phone = 0;
  for (let i = 1; i <= 12; i++) play({ pace: 60, wpm: 50, seed: i, phone: true }, (g) => { phone = Math.max(phone, g.state.creatures.filter((x) => !x.gnats && x.kind !== "elder").length); if (g.state.creatures.filter((x) => x.gnats).length > 1) phone = 99; });
  chk(most <= 7 && phone <= 3, "at most seven creatures on a wide screen; three and one bunch of gnats on a phone", `${most}, ${phone}`);
}

console.log("\n## 2. The cards");
{
  const seen = new Set();
  let twins = 0, dares = 0, late = 0;
  for (let i = 1; i <= 60; i++) {
    let last = "", dare = 0;
    play({ pace: 50, wpm: 70, seed: i, long: true }, (g) => { const s = g.state; if (s.phase !== "rest") { last = ""; return; } const now = s.cards.join(); if (now === last) return; last = now; s.cards.forEach((c) => seen.add(c)); if (s.cards.length !== 3 || new Set(s.cards.map((c) => c[0])).size !== 3) twins++; if (s.cards.includes("dare")) { dare++; if (s.wave < 2) late++; } });
    if (dare > 1) dares++;
  }
  chk(seen.size === Object.keys(R.CARDS).length, `all ${seen.size} cards are offered`, [...seen].join());
  chk(!twins && !dares && !late, "three at a time, no two of one first letter; dare once a night at most, and not in the first rest", JSON.stringify({ twins, dares, late }));
  const has = (cards, o) => { const x = bare(o); for (const c of cards) x.s.has[c] = (x.s.has[c] || 0) + 1; return x; };
  chk(has(["wider"]).g.light() > bare().g.light(), "wider: a larger ring");
  const st = has(["steady"]), n = bare(), slow = st.put("boar", "mountain", 0.2), plain = n.put("boar", "mountain", 0.2);
  chk(st.g.speedOf(slow) < n.g.speedOf(plain) && n.g.speedOf(n.put("boar", "remember", 0.9)) > n.g.speedOf(plain), "steady: slower in the light, where all are slower than in the dark");
  const f = has(["focus"]); const fc = f.put("beetle", "river", 0.6); f.type("ri");
  chk(f.g.speedOf(fc) === 0, "focus: the creature being typed stands still");
  const sw = has(["sweep"]); sw.put("beetle", "journey"); sw.put("gnats", "", 0.8, { gnats: ["a", "e"], of: 2 }); sw.type("journey");
  chk(!sw.s.creatures.length, "sweep: a long word clears the gnats");
  const sp = has(["split"]); sp.put("beetle", "window"); sp.put("moth", "oak"); sp.type("window");
  chk(!sp.s.creatures.length, "split: a clean long word scatters the nearest moth too");
  const em = has(["ember"]); em.s.words = 5; em.put("moth", "oak"); em.put("beetle", "river", 0.3); em.type("oak");
  chk(!em.s.creatures.length, "ember: the sixth word throws a second spark");
  const k = bare(); k.g.take("kindle"); const ban = bare(); ban.g.take("bank"); const fl = bare(); fl.g.take("flare");
  chk(k.s.logs === R.LOGS + 2 && ban.s.logs === R.LOGS + 1 && fl.s.flares === 2, "kindle: two logs; bank: one; flare: one more flare");
  const da = bare(); const one = da.g.mult(); da.s.dared = da.s.wave;
  chk(da.g.mult() === one * 2, "dare: worth double");
}

console.log("\n## 3. The balance");
{
  const N = 60;
  const won = (o) => { const all = Array.from({ length: N }, (_, i) => play({ ...o, seed: i + 1 })); return { p: all.filter((s) => s.phase === "dawn").length / N, mins: avg(all.filter((s) => s.phase === "dawn").map((s) => s.t)) / 60, score: avg(all.map((s) => s.score)) }; };
  for (const long of [false, true]) for (const phone of [false, true]) {
    const name = `${long ? "long" : "short"} night, ${phone ? "phone" : "wide screen"}`;
    const at = R.PACES.map((pace) => won({ pace, wpm: pace, long, phone }));
    const some = [25, 50, 90], slow = some.map((pace) => won({ pace, wpm: pace * 0.85, long, phone }).p), quick = some.map((pace) => won({ pace, wpm: pace * 1.15, long, phone }).p);
    const pct = (a) => a.map((x) => Math.round(x * 100)).join(" ");
    chk(at.every((x) => x.p >= 0.38 && x.p <= 0.72), `${name}: at the pace, dawn in 38 to 72 of 100 nights, from 15 to 130 wpm`, pct(at.map((x) => x.p)));
    chk(slow.every((x) => x <= 0.3) && quick.every((x) => x >= 0.75), `${name}: at 0.85 of the pace few, at 1.15 of it most`, `${pct(slow)}; ${pct(quick)}`);
    const [lo, hi] = long ? [5.2, 9] : [3.4, 5.6];
    chk(at.every((x) => x.mins >= lo && x.mins <= hi), `${name}: a night won lasts ${lo} to ${hi} minutes`, at.map((x) => x.mins.toFixed(1)).join(" "));
    chk(at.every((x, i) => !i || x.score > at[i - 1].score), `${name}: a harder pace pays more`, at.map((x) => Math.round(x.score)).join(" "));
  }
}

console.log("\n## 4. A night does not lean");
{
  /* The mean speed of a wave's creatures, beside the kind's own: the
     same for a typist who loses logs and one who loses none. */
  const speeds = (wpm) => { const by = {}; for (let i = 1; i <= 40; i++) { const ids = new Set(); play({ pace: 50, wpm, seed: i }, (g) => { for (const c of g.state.creatures) if (!ids.has(c.id)) { ids.add(c.id); if (g.state.dared !== g.state.wave) (by[g.state.wave] = by[g.state.wave] || []).push(c.speed * R.KINDS[c.kind].cross * R.crossOf(50)); } }); } return by; };
  const poor = speeds(44), good = speeds(90);
  const off = [1, 2, 3, 4, 5].map((w) => Math.abs(avg(poor[w]) / avg(good[w]) - 1));
  chk(off.every((x) => x < 0.02), "a wave's creatures come at the same speed whoever is losing", off.map((x) => (x * 100).toFixed(1) + "%").join(" "));
}

console.log("\n## 5. One at a time");
{
  let crowd = 0, lost = 0, dawn = 0;
  for (let i = 1; i <= 10; i++) { const s = play({ calm: true, wpm: 8, err: 0.2, seed: i }, (g) => { crowd = Math.max(crowd, g.state.creatures.length); lost = Math.max(lost, R.LOGS - g.state.logs); }); if (s.phase === "dawn") dawn++; }
  chk(crowd === 1 && lost <= 0 && dawn === 10, "at 8 wpm with one key in five wrong: one thing at a time, nothing lost, and dawn every night", JSON.stringify({ crowd, lost, dawn }));
  const g = nightOf({ calm: true });
  for (let i = 0; i < 30 * 600; i++) g.step(1 / 30);
  chk(g.state.creatures.length === 1 && g.state.wave === 1 && g.state.creatures[0].p >= g.light() - 0.001, "left alone for ten minutes, the creature waits at the edge of the light");
}

console.log("\n## 6. The phrases and the colors");
{
  const odd = ELDERS.filter((t) => t.split(" ").length !== 3 || !/^[a-z ]+$/.test(t) || t.length > 24 || blockedIn(t).length);
  chk(ELDERS.length >= 20 && !odd.length && new Set(ELDERS).size === ELDERS.length, `${ELDERS.length} phrases of three plain words, which the word filter passes`, odd.join(" | "));
  const css = readFileSync(join(ROOT, "src/assets/css/partials/pages/game.css"), "utf8");
  const v = Object.fromEntries([...css.matchAll(/--fire-([a-z0-9]+):(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const stage = Object.keys(v).filter((k) => /^\d$/.test(k));
  const low = stage.flatMap((k) => ["wood", "glow", "dawn"].map((g) => [k, g, ratio(v[k], v[g])])).filter((x) => x[2] < 3);
  chk(stage.length === 5 && !low.length, "five stage colors, each 3 to 1 or better on the dark, in the light and at dawn", low.map((x) => `${x[0]} on ${x[1]} ${x[2].toFixed(2)}`).join(", ") || stage.map((k) => `${v[k]} ${ratio(v[k], v.wood).toFixed(1)}`).join(", "));
}

console.log("\n## 13. Tonight and the watch");
{
  const days = Array.from({ length: 28 }, (_, i) => `2027-02-${String(i + 1).padStart(2, "0")}`), plans = days.map((d) => R.tonightPlan(d));
  const again = R.tonightPlan(days[3]);
  chk(JSON.stringify(again) === JSON.stringify(plans[3]) && new Set(plans.map((x) => x.seed)).size === 28 && new Set(plans.map((x) => x.kinds.join())).size >= 6, "a date gives one night, and other dates give others", `${new Set(plans.map((x) => x.kinds.join())).size} pairs of creatures in 28 days`);
  const tops = plans.map((x) => x.levels[5]).sort((a, b) => a - b);
  chk(plans.every((x) => x.levels.length === 6 && x.levels[0] === 1 && x.levels.every((l, i) => !i || l > x.levels[i - 1]) && x.levels[5] >= 5.6 && x.levels[5] <= 8.5 && x.elders.includes(6) && x.kinds[0] !== x.kinds[1] && x.kinds.every((k) => R.MORE[k])), "Tonight has six waves, each harder than the one before, an Elder in the last, and two of the four creatures", `${tops[0]} to ${tops[27]}`);
  const events = (plan) => { const log = [], g = nightOf({ seed: plan.seed, plan, on: (k, d) => log.push(`${k} ${d && d.text ? d.text : d && d.c ? d.c.text : ""}`) }), t = typist(g, 50, mulberry32(5), {}); while (!g.state.over && g.state.t < 3600) { t(1 / 30); g.step(1 / 30); } return log.join("|") + g.state.score; };
  chk(events(plans[0]) === events(R.tonightPlan(days[0])) && events(plans[0]) !== events(plans[1]), "the same keys on the same date give the same night, word for word");
  const tonight = (pace, f, phone) => { const all = plans.flatMap((plan) => [0, 1].map((k) => play({ plan, pace, wpm: pace * f, phone, seed: plan.seed + k }))); return { p: all.filter((s) => s.phase === "dawn").length / all.length, mins: avg(all.filter((s) => s.phase === "dawn").map((s) => s.t)) / 60 }; };
  for (const phone of [false, true]) {
    const at = [15, 25, 50, 90, 130].map((pace) => tonight(pace, 1, phone)), slow = [25, 50, 90].map((pace) => tonight(pace, 0.85, phone).p), quick = [25, 50, 90].map((pace) => tonight(pace, 1.15, phone).p), pct = (a) => a.map((x) => Math.round(x * 100)).join(" ");
    chk(at.every((x) => x.p >= 0.38 && x.p <= 0.78), `Tonight, ${phone ? "phone" : "wide screen"}: at the pace, dawn in 38 to 78 of 100 nights`, pct(at.map((x) => x.p)));
    chk(slow.every((x) => x <= 0.3) && quick.every((x) => x >= 0.75) && at.every((x) => x.mins >= 4 && x.mins <= 6.6), `Tonight, ${phone ? "phone" : "wide screen"}: at 0.85 of the pace few, at 1.15 of it most, and a night won lasts 4 to 6.6 minutes`, `${pct(slow)}; ${pct(quick)}; ${at.map((x) => x.mins.toFixed(1)).join(" ")}`);
  }
  const mid = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const watches = [25, 50, 90].flatMap((pace) => [false, true].map((phone) => Array.from({ length: 24 }, (_, i) => play({ plan: R.WATCH, pace, wpm: pace, phone, seed: i * 13 + 7 }))));
  chk(watches.every((all) => all.every((s) => s.phase === "out")), "the watch has no dawn: every watch ends with the fire out");
  chk(watches.every((all) => mid(all.map((s) => s.wave)) >= 6 && mid(all.map((s) => s.wave)) <= 14), "the watch: at the pace, half of watches end between the sixth wave and the fourteenth", watches.map((all) => mid(all.map((s) => s.wave))).join(" "));
  let lit = [], kindled = 0, seen = new Set();
  const quick = [25, 90].flatMap((pace) => Array.from({ length: 6 }, (_, i) => play({ plan: R.WATCH, pace, wpm: pace * 1.6, seed: i * 17 + 3, prefer: "kindle" }, (g) => { const s = g.state; if (s.phase === "wave") lit[s.wave] = Math.max(lit[s.wave] || 0, g.light() / Math.min(0.9, 0.45 * 1.25 ** (s.has.wider || 0))); kindled = Math.max(kindled, s.has.kindle || 0); for (const c of s.creatures) seen.add(c.kind); })));
  chk(quick.every((s) => s.phase === "out" && s.t < 45 * 60), "the watch ends for a typist well over the pace too, inside 45 minutes", quick.map((s) => `${s.wave} waves, ${Math.round(s.t / 60)} min`).join("; "));
  const least = Math.min(...lit.filter(Boolean));
  chk(lit[8] > 0.999 && lit[12] < lit[9] && lit[12] > 0.8 && least >= 0.3 - 1e-9 && kindled === 3, "past the eighth wave the light draws in, never below three tenths, and there is wood for three kindlings", JSON.stringify({ 8: lit[8], 12: lit[12] && +lit[12].toFixed(2), least: +least.toFixed(2), kindled }));
  chk(Object.keys(R.MORE).every((k) => seen.has(k)), "all four creatures come in the watch", [...seen].join(" "));
  const b = bare({ plan: R.WATCH });
  for (const [kind, takes] of Object.entries(R.MORE).map(([k, v]) => [k, v.takes])) { b.s.logs = 5; b.s.creatures.length = 0; b.put(kind, "zebra", 0.0001); b.g.step(1 / 30); chk(5 - b.s.logs === takes && takes === (kind === "wolf" ? 2 : 1), `a ${kind} that reaches the fire takes ${takes} ${takes === 1 ? "log" : "logs"}`); }
  const old = new Set();
  for (const o of [{}, { long: true }, { calm: true }]) for (let seed = 1; seed <= 8; seed++) play({ ...o, wpm: 50, seed }, (g) => { for (const c of g.state.creatures) old.add(c.kind); });
  chk([...old].sort().join() === "beetle,boar,elder,gnats,moth", "the short night, the long night and One at a time have the five creatures they had, and no other", [...old].sort().join(" "));
}

/* 16. One fire kept by several people (games/fire-room-rules.js; plans/
       games-together.md, F1), by a scripted party. Each seat types the
       creature nearest the fire that is its own to type, at its pace, its
       keys at uneven gaps as a person's are, with three wrong keys in a
       hundred, and helps in the light when its own side is clear. Between
       waves each person reads the cards for two seconds and types the one
       they want most that is still to be had; the same party is also
       played taking none. Then
       four quick seats with the common words, to count how often a key
       goes to a word its typist did not mean. */
{
  const R = await import("../src/assets/js/games/fire-room-rules.js"), FIRE_PACES = (await import("../src/assets/js/games/fire-rules.js")).PACES;
  const mul = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* A gap between keys: about the pace's, uneven, and never under 45 ms. */
  const gapOf = (rnd, pace, speed = 1) => Math.max(45, (60000 / (pace * speed * 5)) * Math.exp((rnd() + rnd() + rnd() - 1.5) * 0.7));
  /* What a person wants most of the cards offered, first to last. */
  const WANT = ["kindle", "steady", "wider", "ember", "flare"];
  function party(seed, seats, speed = 1, cards = true) {
    const r = R.makeFireRoom({ seed, seats, start: 0, keysPerSec: 25 }), rnd = mul(seed ^ 77), night = r.night, busy = seats.map(() => 0), doing = seats.map(() => -1);
    let t = 0, msgs = 0, refused = 0, took = 0;
    for (; !r.s.over && t < 900000; t += 50) {
      r.to(t);
      if (r.s.over) break;
      const w = night.waves[r.s.wave], ms = t - r.s.from;
      if (ms < 0 && r.s.rest) {
        if (cards) seats.forEach((x, n) => {
          if (x.game || x.idle || r.s.rest.took[n] >= 0) return;
          const c = WANT.map((name) => r.s.rest.cards.indexOf(name)).find((i) => i >= 0 && (R.ROOM_CARDS[r.s.rest.cards[i]].fire ? r.s.rest.by[i] < 0 : r.s.seats[n].ember < R.ROOM_CARDS.ember.most));
          if (c == null || t - r.s.rest.at < 2000 + r.s.rest.cards[c].length * (60000 / (x.pace * speed * 5)) * 1.2) return;
          msgs += 2; if (r.card(n, { c }, t)) took++; else refused++;
        });
        doing.fill(-1);
        continue;
      }
      seats.forEach((x, n) => {
        if (x.game || x.idle) return;
        if (doing[n] >= 0) {
          if (t < busy[n]) return;
          if (r.s.by[doing[n]] === R.ALIVE) { msgs++; if (!r.word(n, { i: doing[n] }, t)) refused++; }
          doing[n] = -1;
        }
        let best = -1, left = Infinity;
        for (let i = w.lo; i < w.hi; i++) {
          const c = night.list[i];
          if (r.s.by[i] !== R.ALIVE || ms < c.born + 250 || doing.includes(i) || (c.seat !== n && ms < c.ring)) continue;
          if (c.home - ms < left) { left = c.home - ms; best = i; }
        }
        if (best < 0) return;
        const c = night.list[best];
        let time = 220; for (let k = 0; k < (c.min + c.max) / 2; k++) time += gapOf(rnd, x.pace, speed) * (rnd() < 0.03 ? 3 : 1);
        doing[n] = best; busy[n] = t + time;
        if (c.seat !== n || ms >= c.ring) { msgs++; r.mine(n, { i: best }, t); }
      });
    }
    return { dawn: r.s.over === "dawn", secs: t / 1000, msgs, refused, took, got: r.s.seats.map((x) => x.got), lost: r.s.seats.map((x) => x.lost) };
  }
  const N = 30, of = (mk, speed, cards = true) => { let dawn = 0, secs = 0, msgs = 0, refused = 0, took = 0; const got = [], lost = []; for (let i = 0; i < N; i++) { const o = party(31 + i * 7919, mk(), speed, cards); dawn += o.dawn ? 1 : 0; secs = Math.max(secs, o.secs); msgs = Math.max(msgs, o.msgs); refused += o.refused; took = Math.max(took, o.took); o.got.forEach((v, k) => { got[k] = (got[k] || 0) + v / N; lost[k] = Math.max(lost[k] || 0, o.lost[k]); }); } return { took, dawn: Math.round((100 * dawn) / N), secs: Math.round(secs), msgs, refused, got: got.map(Math.round), lost }; };
  const same = (p, n = 2) => () => Array.from({ length: n }, () => ({ pace: p }));
  /* With the cards a party takes, and with none taken. */
  const two = FIRE_PACES.map((p) => of(same(p))), bare = FIRE_PACES.map((p) => of(same(p), 1, false));
  chk(two.every((x) => x.dawn >= 83) && two.some((x) => x.dawn < 100), "16. two people at their own paces, taking a card each between waves, see dawn in most nights and not in all", FIRE_PACES.map((p, i) => `${p}: ${two[i].dawn}`).join(", "));
  chk(bare.every((x) => x.dawn >= 60 && x.dawn <= 95) && bare.every((x, i) => x.dawn <= two[i].dawn), "16. two who take no card still see dawn in most nights, and never more often than with them", FIRE_PACES.map((p, i) => `${p}: ${bare[i].dawn}`).join(", "));
  const four = [25, 70, 130].map((p) => of(same(p, 4))), four0 = [25, 70, 130].map((p) => of(same(p, 4), 1, false));
  chk(four.every((x) => x.dawn >= 80) && four0.every((x) => x.dawn >= 50), "16. so do four, both ways", `with cards ${four.map((x) => x.dawn).join(", ")}; with none ${four0.map((x) => x.dawn).join(", ")}`);
  /* A party of one: a person beside a seat the game plays. */
  const one = FIRE_PACES.map((p) => of(() => [{ pace: p }, { pace: p, game: true }])), one0 = FIRE_PACES.map((p) => of(() => [{ pace: p }, { pace: p, game: true }], 1, false));
  const mean = (list) => Math.round(list.reduce((a, x) => a + x.dawn, 0) / list.length);
  chk(one0.every((x) => x.dawn >= 65 && x.dawn <= 98) && mean(one0) >= 80 && mean(one0) <= 93 && one.every((x, i) => x.dawn >= one0[i].dawn), "16. a person alone beside a seat the game plays can lose the night: dawn in most nights and not in all with no cards, and oftener with them", `with none ${one0.map((x) => x.dawn).join(", ")}; with cards ${one.map((x) => x.dawn).join(", ")}`);
  const quick = [25, 70, 130].map((p) => of(same(p), 1.1, false)), slow = [25, 70, 130].map((p) => of(same(p), 0.85)), slow0 = [25, 70, 130].map((p) => of(same(p), 0.85, false));
  chk(quick.every((x) => x.dawn >= 90) && slow.every((x) => x.dawn <= 50) && slow0.every((x) => x.dawn <= 20), "16. the pace matters more than the cards: a tenth quicker sees dawn with none, and well under the pace does not with all", `quicker, no cards ${quick.map((x) => x.dawn).join(", ")}; slower, with cards ${slow.map((x) => x.dawn).join(", ")}; slower, with none ${slow0.map((x) => x.dawn).join(", ")}`);
  chk(two.every((x) => x.took >= 4) && bare.every((x) => x.took === 0), "16. the party that takes cards takes them: in its fullest night, four or more between two", two.map((x) => x.took).join(", "));
  /* Among two people or more, no side can cost more than half the logs (mostLost). A person alone has them all to lose (mayLose). */
  const beside = [25, 70, 130].map((p) => of(() => [{ pace: p, idle: true }, { pace: p, game: true }]));
  chk(beside.every((x) => x.dawn === 100 && x.lost[0] <= 1) && R.mayLose(2, 1) === R.logsFor(2) && R.mayLose(2, 2) === R.mostLost(2) && R.awayAfter(130, true) === R.AWAY_ALONE_MS && R.awayAfter(15, true) > R.AWAY_ALONE_MS && R.awayAfter(15, false) === R.AWAY_MS, "16. a person alone has the whole stack to lose, and so counts as away sooner, by their pace: one who leaves the desk comes back to a fire still burning", beside.map((x) => `${x.dawn} (${x.lost[0]} lost)`).join(", "));
  const pair = of(() => [{ pace: 25 }, { pace: 100 }]), idle = of(() => [{ pace: 25, idle: true }, { pace: 100 }]);
  chk(pair.dawn >= 70 && pair.got[0] >= 40 && pair.lost[0] <= R.mostLost(2), "16. a person at 25 beside one at 100 has a night's work of their own, and the two see dawn in most nights", `dawn ${pair.dawn}; the slower scattered ${pair.got[0]}, the quicker ${pair.got[1]}`);
  chk(idle.lost[0] <= R.mostLost(2) && R.mostLost(2) < R.logsFor(2) && R.mostLost(4) < R.logsFor(4) && idle.dawn >= pair.dawn - 15, "16. and if the slower one stops typing altogether they count as away: their side costs no more, and the quicker one sees dawn about as often as with them", `their side cost ${idle.lost[0]} of ${R.logsFor(2)} at most; dawn ${idle.dawn}, and ${pair.dawn} with them typing`);
  const most = of(same(130, 4));
  chk(most.msgs < 4800 && most.secs < 420 && [...two, ...four].every((x) => x.refused === 0), "16. the busiest night, four people at 130, is within what a night may send and last, and the room refuses no honest word", `${most.msgs} messages, ${most.secs} s`);

  /* Four quick seats, key by key, with the words: a first key takes the seat's own word first, then the
     nearest the fire (together/fire.js). Where two words begin alike it may take one the typist did not mean. */
  const { readFileSync } = await import("node:fs");
  const list = JSON.parse(readFileSync(new URL("../src/data/words/en-1k.json", import.meta.url), "utf8")), words = (Array.isArray(list) ? list : list.words).filter((w) => /^[a-z]{2,12}$/.test(w));
  function crowd(seed, paces) {
    const seats = paces.map((pace) => ({ pace })), r = R.makeFireRoom({ seed, seats, start: 0, keysPerSec: 25 }), nt = r.night, texts = R.wordsFor(seed, nt, words), rnd = mul(seed ^ 991);
    const hand = seats.map(() => ({ at: 0, tgt: -1, done: 0 })), o = { keys: 0, first: 0, wrong: 0, alike: 0, most: 0 };
    for (let t = 0; !r.s.over && t < 900000; t += 10) {
      r.to(t);
      if (r.s.over) break;
      const w = nt.waves[r.s.wave], ms = t - r.s.from, held = (i) => { const h = r.s.held.find((x) => x[0] === i && x[2] > t); return h ? h[1] : -1; }, out = [];
      for (let i = w.lo; i < w.hi; i++) if (r.s.by[i] === R.ALIVE && ms >= nt.list[i].born) out.push(i);
      o.most = Math.max(o.most, out.length);
      seats.forEach((x, n) => {
        const h = hand[n];
        if (t < h.at) return;
        if (h.tgt >= 0 && r.s.by[h.tgt] !== R.ALIVE) { h.tgt = -1; h.at = t + 150; return; }
        if (h.tgt < 0) {
          const mine = out.filter((i) => { const c = nt.list[i]; return (c.seat === n || ms >= c.ring) && (held(i) < 0 || held(i) === n); });
          if (!mine.length) { h.at = t + 60; return; }
          const near = (a, b) => R.placeOf(nt.list[a], ms) - R.placeOf(nt.list[b], ms), meant = mine.slice().sort(near)[0], ch = texts[meant][0];
          const got = mine.filter((i) => texts[i][0] === ch).sort((a, b) => Number(nt.list[a].seat !== n) - Number(nt.list[b].seat !== n) || near(a, b))[0];
          const lit = mine.filter((i) => ms >= nt.list[i].ring).map((i) => texts[i][0]);
          o.first++; o.keys++; if (new Set(lit).size < lit.length) o.alike++; if (got !== meant) o.wrong++;
          h.tgt = got; h.done = 1;
          if (nt.list[got].seat !== n || ms >= nt.list[got].ring) r.mine(n, { i: got }, t);
          h.at = t + gapOf(rnd, x.pace);
          return;
        }
        o.keys++;
        if (rnd() < 0.03) { h.at = t + gapOf(rnd, x.pace) * 3; return; }
        if (++h.done >= texts[h.tgt].length) { r.word(n, { i: h.tgt }, t); h.tgt = -1; h.at = t + 220 + gapOf(rnd, x.pace); }
        else { if ((nt.list[h.tgt].seat !== n || ms >= nt.list[h.tgt].ring) && t % 1500 < 10) r.mine(n, { i: h.tgt }, t); h.at = t + gapOf(rnd, x.pace); }
      });
    }
    return o;
  }
  const c4 = { keys: 0, first: 0, wrong: 0, alike: 0, most: 0 }, c2 = { keys: 0, wrong: 0 };
  for (let i = 0; i < 12; i++) { const o = crowd(77 + i * 7919, [60, 80, 100, 120]); for (const k of ["keys", "first", "wrong", "alike"]) c4[k] += o[k]; c4.most = Math.max(c4.most, o.most); const q = crowd(77 + i * 7919, [40, 70]); c2.keys += q.keys; c2.wrong += q.wrong; }
  chk(c4.wrong * 50 <= c4.keys && c2.wrong === 0, "16. with four seats at 60, 80, 100 and 120 wpm, fewer than one key in fifty goes to a word its typist did not mean, and with two seats none does", `${c4.wrong} of ${c4.keys} keys, one in ${c4.wrong ? Math.round(c4.keys / c4.wrong) : "none"}; two words in the light begin alike at ${Math.round((100 * c4.alike) / c4.first)} first keys in 100; ${c4.most} creatures out at most`);
}

if (!B) { console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
const snap = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
async function open(mode, { view = WIDE, mobile = false, reduced = false, scheme = "light", rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  await p.goto(`${B}/practice/keep-the-fire/${mode === "short" ? "" : `?mode=${mode}`}`, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  if (mobile && view.height < 560) {
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = { ...pr.preferences, mobileKeyboard: "off" }; return pr; }); });
    await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  }
  await p.evaluate((r) => {
    window.__ttGameRate = r; window.__gtLive = [];
    new MutationObserver((recs) => { for (const x of recs) for (const n of x.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent); }).observe(document.getElementById("gx-live"), { childList: true, subtree: true });
  }, rate);
  if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 });
  return { ctx, p, errors };
}
/* One step of play with real keys: a card, or the nearest creature. */
async function turn(p, prefer = []) {
  const s = await snap(p);
  if (!s || s.state !== "play") return s;
  if (s.phase === "rest") { const want = s.card || prefer.find((c) => s.cards.includes(c)) || s.cards[0]; await p.keyboard.type(want.slice(s.card ? s.cardAt : 0)); return s; }
  const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0];
  if (!c) { await p.waitForTimeout(30); return s; }
  await p.keyboard.type(c.gnats ? c.gnats[0] : c.text.slice(c.done));
  return s;
}
const plates = (p) => p.evaluate(() => {
  const st = document.getElementById("gx-stage").getBoundingClientRect(), s = window.__ttGame.snapshot();
  const all = [...document.querySelectorAll(".gx-fire__plate:not(.gx-fire__plate--gnats)")].map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent, x: r.left - st.left, y: r.top - st.top, w: r.width, h: r.height, whole: r.left >= st.left - 1 && r.right <= st.right + 1 && r.top >= st.top - 1 && r.bottom <= st.bottom + 1, font: parseFloat(getComputedStyle(e).fontSize) }; });
  const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 3 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 3;
  const f = { x: s.fire.x - s.fire.w / 2, y: s.fire.y - s.fire.h / 2, w: s.fire.w, h: s.fire.h };
  let over = 0;
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (hit(all[i], all[j])) over++;
  return { n: all.length, over, onFire: all.filter((a) => hit(a, f)).length, cut: all.filter((a) => !a.whole).map((a) => a.t), font: Math.min(99, ...all.map((a) => a.font)) };
});

console.log("\n## 7. A short night");
await Promise.all([[WIDE, false, "light"], [PHONE, true, "dark"]].map(async ([view, mobile, scheme]) => {
  const tag = `${view.width} ${scheme}`, { ctx, p, errors } = await open("short", { view, mobile, scheme, rate: 2 });
  const sum = { looks: 0, over: 0, onFire: 0, cut: [], font: 99, most: 0 };
  let rest = null, elder = false, i = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 200000) {
    const s = await snap(p);
    if (!s || s.state !== "play" || s.phase === "dawn" || s.phase === "out") break;
    if (s.phase === "rest" && !rest) rest = await p.evaluate(() => ({ cards: [...document.querySelectorAll(".gx-fire__card")].map((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.scrollWidth <= e.clientWidth + 1; }), ask: document.querySelector(".gx-fire__ask").textContent }));
    if (s.creatures.some((c) => c.kind === "elder")) elder = true;
    /* Let the wood fill a little, so that the plates have to share it. */
    if (s.phase === "wave" && s.wave > 1 && s.creatures.length < 4 && s.creatures.every((c) => c.p > 0.55)) { await p.waitForTimeout(40); }
    else await turn(p, ["kindle", "bank"]);
    if (++i % 2) { const l = await plates(p); if (l.n) { sum.looks++; sum.over += l.over ? 1 : 0; sum.onFire += l.onFire ? 1 : 0; sum.cut.push(...l.cut); sum.font = Math.min(sum.font, l.font); sum.most = Math.max(sum.most, l.n); } }
  }
  const ended = await p.waitForFunction(() => window.__ttGame.state === "end", null, { timeout: 15000 }).then(() => true, () => false);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, wide: document.documentElement.scrollWidth > innerWidth, kept: (JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {}).gameStats || {} }));
  const m = (e.kept.byMode || {})["fire-short"] || {};
  chk(ended && elder && /dawn|personal best/i.test(e.title), `${tag}: a quick typist meets the Elder and sees dawn`, e.title);
  chk(rest && rest.cards.length === 3 && rest.cards.every(Boolean) && rest.ask === "Type a word to take it", `${tag}: three cards between waves, whole and on the screen`, JSON.stringify(rest));
  chk(sum.looks > 30 && !sum.cut.length && sum.font >= 20, `${tag}: every word is whole on the stage, at 20 px or more`, JSON.stringify({ looks: sum.looks, most: sum.most, cut: sum.cut.slice(0, 5), font: sum.font }));
  /* Plates glide apart, so two may touch for a moment as one arrives. */
  chk(sum.onFire <= sum.looks * 0.02 && sum.over <= sum.looks * 0.05, `${tag}: words stand clear of the fire and of one another`, JSON.stringify({ onFire: sum.onFire, over: sum.over, looks: sum.looks }));
  chk(/Waves/.test(e.stats) && /Scattered/.test(e.stats) && /Logs left/.test(e.stats) && !e.wide, `${tag}: the card tells the waves, what was scattered and the logs left`, e.stats);
  chk(m.highScore > 0 && m.rounds === 1 && m.wins === 1 && m.topPace === 40, `${tag}: the profile keeps the score, the win and the pace dawn was seen at`, JSON.stringify(m));
  chk(!errors.length, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}));

console.log("\n## 8. One at a time, by ear");
{
  const { ctx, p, errors } = await open("calm", { rate: 3 });
  let crowd = 0, plain = true, cards = null;
  const t0 = Date.now(), words = new Set();
  while (Date.now() - t0 < 60000 && words.size < 14) {
    const s = await turn(p);
    if (!s || s.state !== "play") break;
    crowd = Math.max(crowd, s.creatures.length); if (s.creatures[0] && !s.creatures[0].gnats) words.add(s.creatures[0].text);
    if (s.phase === "rest") cards = s.cards;
    await p.waitForTimeout(120);
  }
  const u = await p.evaluate(() => ({ said: window.__gtLive.slice(), hud: document.querySelector(".gx-hud").textContent, pace: (document.getElementById("gx-pace") || { hidden: true }).hidden }));
  plain = !/Logs/.test(u.hud) && u.pace !== false;
  const heard = [...words].filter((w) => u.said.some((t) => new RegExp(`^(A moth|A beetle|A boar|The Elder): ${w}\\.$`).test(t)));
  chk(crowd === 1 && plain, "one thing at a time, with no logs and no pace shown", JSON.stringify({ crowd, hud: u.hud }));
  chk(heard.length >= words.size - 1 && words.size >= 10, "each creature is said with its word", `${heard.length} of ${words.size}`);
  chk(u.said.some((t) => /^Gnats: [a-z](, [a-z])+\.$/.test(t)) && cards && u.said.some((t) => t.startsWith("Wave over.") && cards.every((c) => t.includes(`${c}: `))), "so are a bunch of gnats, and the cards with what each does", JSON.stringify(u.said.filter((t) => /Gnats|Wave over/.test(t)).slice(0, 2)));
  chk(!errors.length, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 9. The frame, one night alone");
{
  const { ctx, p } = await open("short", { rate: 1 });
  let from = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 60000) {
    const s = await snap(p);
    if (!s || s.state !== "play") break;
    /* Quick through the first waves; the crowd is measured at true speed. */
    if (!from) await p.evaluate((w) => { window.__ttGameRate = w < 3 ? 6 : 1; }, s.wave);
    if (!from && s.wave >= 3 && s.phase === "wave") { from = Date.now(); await p.evaluate(() => window.__ttGame.resetCosts()); }
    if (from && Date.now() - from > 25000) break;
    if (s.phase === "wave" && from && s.creatures.length < 5 && s.creatures.every((c) => c.p > 0.5)) await p.waitForTimeout(60); else await turn(p, ["kindle", "bank"]);
  }
  const c = await p.evaluate(() => window.__ttGame.frameCosts().sort((x, y) => x - y)), at = (q) => c[Math.floor(c.length * q)];
  chk(from && c.length > 200 && at(0.95) < 4, "the round's own work is under 4 ms a frame at the 95th percentile", `median ${at(0.5).toFixed(2)}, 95th ${at(0.95).toFixed(2)} ms, ${c.length} frames`);
  const kept = (await snap(p) || {}).baked;
  chk(kept > 0 && kept < 250, "the clearing's kept picture is painted in under a quarter of a second", `${kept && kept.toFixed(0)} ms`);
  { const held = await p.evaluate(() => window.__ttGame.snapshot().held); chk(held > 0 && held < 80 && held < kept, "and it is painted a piece at a time while the round loads, no piece holding the page for 80 ms", `${held && held.toFixed(0)} ms the longest`); }
  await ctx.close();
}

console.log("\n## 10. Reduced motion");
{
  const run = async (reduced) => { const { ctx, p, errors } = await open("short", { reduced, rate: 2 }); let sparks = 0; for (let i = 0; i < 12; i++) { await turn(p); await p.waitForTimeout(60); sparks += (await snap(p)).sparks; } const s = await snap(p); await ctx.close(); return { sparks, keeper: s.keeper, scattered: s.scattered, errors }; };
  const [a, b] = [await run(true), await run(false)];
  chk(a.sparks === 0 && a.keeper > 0 && a.scattered >= 3 && !a.errors.length, "no sparks, the keeper stands by the fire, and the night still plays", JSON.stringify(a));
  chk(b.sparks > 0 && b.keeper > 0, "with motion, both are there", JSON.stringify(b));
}

console.log("\n## 11. A phone with its keyboard up");
/* A short window stands for a phone whose own keyboard has taken its room, so the
   site's is closed there (open); the site's comes up in the whole of the screen. */
for (const sizes of [[[390, 460], [360, 400]], [[390, 664], [360, 640], [320, 568]]]) {
  const { ctx, p } = await open("short", { view: { width: 390, height: sizes[0][1] }, mobile: true, rate: 3 });
  let cut = [], looks = 0, onFire = 0, rest = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 60000 && !rest) {
    const s = await turn(p, ["kindle"]);
    if (!s || s.state !== "play") break;
    const l = await plates(p); if (l.n) { looks++; cut.push(...l.cut); onFire += l.onFire ? 1 : 0; }
    if ((await snap(p)).phase === "rest") rest = await p.evaluate(() => { const box = document.querySelector(".gx-fire__rest").getBoundingClientRect(), line = document.querySelector(".gx-line, #gx-typed").getBoundingClientRect(); return { names: [...document.querySelectorAll(".gx-fire__cardname")].map((e) => { const r = e.getBoundingClientRect(); return r.top >= box.top - 1 && r.bottom <= box.bottom + 1; }), line: line.bottom <= innerHeight }; });
  }
  chk(looks > 10 && !cut.length && onFire <= looks * 0.05, "every word is whole and clear of the fire", JSON.stringify({ looks, cut: cut.slice(0, 4), onFire }));
  /* The longest two descriptions there are, whichever cards were dealt: two
     of two lines pushed the top of the panel out of reach. */
  const LONG = Object.values(R.CARDS).map((c) => c.does(0)).sort((x, y) => y.length - x.length).slice(0, 2);
  for (const [w, h] of sizes) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(250);
    const tall = await p.evaluate((all) => {
      const does = [...document.querySelectorAll(".gx-fire__does")], b = document.querySelector(".gx-fire__rest");
      if (does.length !== 3 || b.hidden) return null;
      does[0].textContent = all[0]; does[1].textContent = all[1];
      const box = b.getBoundingClientRect(), ask = document.querySelector(".gx-fire__ask").getBoundingClientRect(), cards = [...document.querySelectorAll(".gx-fire__card")].map((c) => c.getBoundingClientRect());
      return { ask: Math.round(ask.top - box.top), foot: Math.round(box.bottom - Math.max(...cards.map((c) => c.bottom))), over: b.scrollHeight - b.clientHeight };
    }, LONG);
    chk(tall && tall.ask >= 0 && tall.foot >= 0 && tall.over <= 0, `at ${w} by ${h} the line and three cards, two with the longest words there are, are whole`, JSON.stringify(tall));
  }
  chk(rest && rest.names.length === 3 && rest.names.every(Boolean) && rest.line, "the three cards' words and the line are in view", JSON.stringify(rest));
  await ctx.close();
}

console.log("\n## 12. The fire and the place");
{
  const ctx = await browser.newContext({ viewport: WIDE, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const go = async (q = "") => { await p.goto(`${B}/practice/keep-the-fire/${q}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 }); };
  const read = () => p.evaluate(() => { const row = (id, attr) => { const box = document.getElementById(id), keys = [...box.querySelectorAll("button")], fold = document.querySelector(`[data-gx-fold="${id}"]`); return { hidden: box.hidden, ids: keys.map((k) => k.dataset[attr]), names: keys.map((k) => k.textContent.trim()), pictures: keys.map((k) => { const i = k.querySelector("img"); return i && i.complete && i.naturalWidth > 0 ? i.getAttribute("src") : ""; }), pressed: keys.filter((k) => k.getAttribute("aria-pressed") === "true").map((k) => k.textContent.trim()), fold: fold ? { hidden: fold.hidden, open: fold.getAttribute("aria-expanded"), name: fold.querySelector(".gx-fold__name").textContent.trim(), says: fold.textContent.trim().replace(/\s+/g, " "), picture: fold.querySelector("img").getAttribute("src") } : null }; }; return { fires: row("gx-fires", "gxFire"), places: row("gx-places", "gxPlace") }; });
  await go(); await p.waitForTimeout(300);
  const a = await read();
  chk(a.fires.hidden && a.places.hidden && a.fires.fold.open === "false" && a.places.fold.open === "false" && a.fires.fold.says === "Fire, Wood" && a.places.fold.says === "Place, Clearing", "the fire and the place are two pictures, each named with what is chosen, and no row is open until one is pressed", JSON.stringify([a.fires.fold.says, a.places.fold.says]));
  await p.click('[data-gx-fold="gx-fires"]'); await p.waitForTimeout(200);
  const b = await read();
  chk(!b.fires.hidden && b.places.hidden && b.fires.ids.join() === "wood,copper,driftwood,charcoal" && b.fires.names.join() === "Wood,Copper,Driftwood,Charcoal" && new Set(b.fires.pictures).size === 4 && b.fires.pictures.every(Boolean), "pressed, the fire's picture opens four fires, each with its name and a picture of its own", b.fires.names.join(", "));
  await p.click('[data-gx-fire="driftwood"]'); await p.waitForTimeout(200);
  const c = await read();
  chk(c.fires.hidden && c.fires.fold.name === "Driftwood" && c.fires.fold.picture === b.fires.pictures[2], "a fire chosen closes its row, and the picture and its name are the fire chosen", c.fires.fold.name);
  await p.click('[data-gx-fold="gx-places"]'); await p.waitForTimeout(200);
  const d = await read();
  chk(!d.places.hidden && d.fires.hidden && d.places.ids.join() === "clearing,river,snow,summit" && d.places.names.join() === "Clearing,River,Snow,Summit" && new Set(d.places.pictures).size === 4 && d.places.pictures.every(Boolean), "the place's picture opens four places, and only one row is open at a time", d.places.names.join(", "));
  await p.click('[data-gx-place="river"]'); await p.waitForTimeout(200);
  await p.reload({ waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 }); await p.waitForTimeout(300);
  const e = await read();
  chk(e.fires.fold.name === "Driftwood" && e.places.fold.name === "River" && e.fires.hidden && e.places.hidden, "both choices are kept when the page is opened again", JSON.stringify([e.fires.fold.name, e.places.fold.name]));
  await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 }); const s = await snap(p);
  chk(s && s.fireKind === "driftwood" && s.place === "river", "and they are the fire that burns and the place it burns in", `${s && s.fireKind} ${s && s.place}`);
  await go("?mode=tonight"); await p.waitForTimeout(300);
  const f = await read();
  await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 }); const t = await snap(p);
  chk(f.places.fold.hidden && !f.fires.fold.hidden && t && t.place === "clearing" && t.fireKind === "driftwood", "Tonight offers no place and is in the clearing, with the fire chosen", `${t && t.place}`);
  chk(!errors.length, "no error", errors.join("; "));
  await ctx.close();
}

console.log("\n## 14. The ways");
{
  const ctx = await browser.newContext({ viewport: WIDE, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const go = async (q = "") => { await p.goto(`${B}/practice/keep-the-fire/${q}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 }); };
  const read = () => p.evaluate(() => { const keys = [...document.querySelectorAll("[data-gx-mode]")], now = document.getElementById("gx-now"); return { ids: keys.map((k) => k.dataset.gxMode), pictures: keys.map((k) => [...k.querySelectorAll("svg path")].map((x) => x.getAttribute("d")).join("")), names: keys.map((k) => k.querySelector(".gx-mode__label").textContent.trim()), seen: keys.map((k) => [...k.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent.trim() && !e.closest(".visually-hidden") && !e.closest("svg")).length), pressed: keys.filter((k) => k.getAttribute("aria-pressed") === "true").map((k) => k.dataset.gxMode), now: now ? now.textContent.trim() : "" }; });
  await go();
  const a = await read();
  chk(a.ids.join() === "short,long,calm,tonight,watch" && a.names.join("|") === "Short night|Long night|One at a time|Tonight|The watch", "five ways, each key with its name for a screen reader", a.names.join(", "));
  chk(new Set(a.pictures).size === 5 && a.pictures.every(Boolean), "each way has a picture of its own", `${new Set(a.pictures).size} pictures`);
  chk(a.seen.every((n) => n === 0) && a.pressed.join() === "short" && a.now.startsWith("Short night"), "only the chosen way's name is written, under the row, and a newcomer starts on the short night", a.now);
  await p.click('[data-gx-mode="tonight"]');
  const b = await read(), today = new Date(`${new Date().toISOString().slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
  chk(b.now === `Tonight ${today}`, "under Tonight stands the date", b.now);
  await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 });
  await p.evaluate(() => { window.__ttGameRate = 6; });
  let s = await snap(p); const kinds = new Set(), words = [];
  const plan = R.tonightPlan(new Date().toISOString().slice(0, 10));
  for (let i = 0; i < 4000 && s && s.state === "play" && !(s.wave >= 3 && plan.kinds.some((k) => kinds.has(k))); i++) { s = await turn(p, ["kindle", "wider"]); if (s) for (const c of s.creatures || []) { kinds.add(c.kind); if (c.text && !words.includes(c.text) && c.kind !== "elder") words.push(c.text); } }
  chk(s && s.day === plan.day && s.waves === 6 && String(s.kinds) === String(plan.kinds) && plan.kinds.some((k) => kinds.has(k)), "Tonight is today's night: six waves, and its own creatures come", `${s && s.day} ${[...kinds].join(" ")}`);
  const first = await (async () => { const c2 = await browser.newContext({ viewport: WIDE, serviceWorkers: "block" }), q = await c2.newPage(); await q.goto(`${B}/practice/keep-the-fire/?mode=tonight`, { waitUntil: "load" }); await q.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 }); await q.click("#game-start"); await q.waitForFunction(() => window.__ttGame.state === "play" && window.__ttGame.snapshot().creatures.length > 0, null, { timeout: 15000 }); const t = (await snap(q)).creatures[0].text; await c2.close(); return t; })();
  chk(first === words[0], "and it opens with the same word for another visitor", `${first} and ${words[0]}`);
  await go();
  const c = await read();
  chk(c.pressed.join() === "tonight", "the way last played is the way the start screen opens on", c.pressed.join());
  await p.click('[data-gx-mode="watch"]'); await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 });
  const hud = await p.evaluate(() => document.querySelector('[data-hud="wave"] [data-hud-value]').textContent.trim()), w = await snap(p);
  chk(w && w.endless === true && hud === "1", "the watch counts its waves and names no last one", hud);
  await go("?mode=short");
  const hid = await p.evaluate(() => document.getElementById("gx-firewords").hidden);
  await p.click('[data-gx-mode="tonight"]'); const hid2 = await p.evaluate(() => document.getElementById("gx-firewords").hidden);
  await p.click('[data-gx-mode="watch"]');
  const lists = await p.evaluate(() => ({ hidden: document.getElementById("gx-firewords").hidden, names: [...document.querySelectorAll("#gx-firewords-in option")].map((o) => o.textContent.trim()), now: document.getElementById("gx-firewords-in").value, named: document.getElementById("gx-firewords-in").getAttribute("aria-labelledby") === "gx-firewords-name" }));
  chk(hid && hid2 && !lists.hidden && lists.named && lists.names.join("|") === "Common words|5,000 words|10,000 words|Mammals|Birds" && lists.now === "", "the watch alone offers a choice of words, five lists, and starts on the common words", JSON.stringify(lists));
  await p.selectOption("#gx-firewords-in", "en-birds");
  const birds = new Set(JSON.parse(readFileSync(join(ROOT, "src/data/words/en-birds.json"), "utf8")).words || JSON.parse(readFileSync(join(ROOT, "src/data/words/en-birds.json"), "utf8")));
  await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 12000 });
  await p.evaluate(() => { window.__ttGameRate = 6; });
  const typed = new Set(); let bs = await snap(p);
  for (let i = 0; i < 1500 && bs && bs.state === "play" && typed.size < 12; i++) { bs = await turn(p, ["kindle"]); if (bs) for (const c of bs.creatures || []) if (c.text && c.kind !== "elder") typed.add(c.text); }
  const skipped = await p.evaluate(() => { const g = window.__ttGame; return g && g.snapshot().list; });
  chk(typed.size >= 12 && [...typed].every((t) => birds.has(t)) && skipped === "en-birds", "a watch on Birds is drawn from the birds' names", [...typed].slice(0, 8).join(" "));
  await go("?mode=watch");
  const keptList = await p.evaluate(() => document.getElementById("gx-firewords-in").value);
  await p.selectOption("#gx-firewords-in", "");
  chk(keptList === "en-birds", "and the list chosen is kept for the next watch", keptList);
  chk(!errors.length, "no error", errors.join("; "));
  await ctx.close();
}

console.log("\n## 15. The places");
{
  const ctx = await browser.newContext({ viewport: WIDE, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.goto(`${B}/practice/keep-the-fire/`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  const src = await p.evaluate(() => { const u = [...performance.getEntriesByType("resource")].map((r) => r.name).find((n) => /\/games\/fire\.js/.test(n)); return u ? u.replace(/fire\.js/, "fire-stage.js") : "/assets/js/games/fire-stage.js"; });
  const r = await p.evaluate(async (url) => {
    const S = await import(url), out = { ids: Object.keys(S.PLACES), ms: {}, sum: {}, moved: {}, ring: {} };
    const make = (place, reduced) => { const host = document.createElement("div"); host.style.cssText = "position:fixed;left:0;top:0;width:900px;height:560px;visibility:hidden"; host.innerHTML = "<canvas></canvas>"; document.body.append(host); const wood = S.createWood(host.querySelector("canvas"), place === undefined ? { reduced } : { reduced, place }); wood.resize(900, 560); return { host, wood }; };
    const kept = (host) => { const g = host.querySelector("canvas"), d = g.getContext("2d").getImageData(0, 0, g.width, g.height).data; let n = 0; for (let i = 0; i < d.length; i += 97) n = (n * 31 + d[i]) >>> 0; return n; };
    const live = (host) => { const g = [...host.querySelectorAll(":scope > canvas")].pop(), d = g.getContext("2d").getImageData(0, 0, g.width, g.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
    const still = { creatures: [], logs: 5, waves: 5, wave: 1, phase: "wave", target: null };
    for (const place of [undefined, ...out.ids]) { const { host, wood } = make(place, true); out.ms[place || "none"] = Math.round(wood.baked); out.sum[place || "none"] = kept(host); host.remove(); }
    for (const reduced of [false, true]) { const { host, wood } = make("snow", reduced), a = make("clearing", reduced); for (const w of [wood, a.wood]) { for (let i = 0; i < 30; i++) w.step(1 / 60, 5, []); w.draw(still, { lightAt: 0.45, done: 0, mood: "calm" }); } out.moved[reduced ? "reduced" : "full"] = live(host); out.moved[reduced ? "clearingReduced" : "clearing"] = live(a.host); host.remove(); a.host.remove(); }
    for (const place of ["river", "clearing"]) { const { host, wood } = make(place, true), c = { id: 1, kind: "beetle", text: "river", done: 0, p: 0.8, at: -0.9, seed: 1, drift: 0, speed: 0 }, s = { ...still, creatures: [c] }; wood.step(1 / 60, 5, [c]); wood.draw(still, { lightAt: 0.45, done: 0, mood: "calm" }); const none = live(host); wood.draw(s, { lightAt: 0.45, done: 0, mood: "calm" }); out.ring[place] = live(host) - none; host.remove(); }
    /* the summit: its hours, its cloud, and the coat of what comes */
    { const coat = (place) => { const { host, wood } = make(place, true), c = { id: 1, kind: "boar", text: "rock", done: 0, p: 0.3, at: 0.4, seed: 1, drift: 0, speed: 0 }; wood.step(1 / 60, 5, [c]); wood.draw({ ...still, creatures: [c] }, { lightAt: 0.45, done: 0.7, mood: "calm" }); const g = [...host.querySelectorAll(":scope > canvas")].pop(), pl = wood.place(c), d = g.getContext("2d").getImageData(Math.round((pl.x - 30) * (g.width / 900)), Math.round((pl.y - 30) * (g.height / 560)), 60, 60).data; let n = 0, sum = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; sum += d[i] + d[i + 1] + d[i + 2]; } host.remove(); return n ? sum / n : 0; };
      const a = make("summit", false), b = make("summit", true), at = (wood, done) => { wood.step(1 / 60, 5, []); wood.draw(still, { lightAt: 0.45, done, mood: "calm" }); return wood.layers; };
      const early = at(a.wood, 0), late = at(a.wood, 0.8), stillOne = at(b.wood, 0);
      out.summit = { duskEarly: early.dusk && early.dusk.a, duskLate: late.dusk && late.dusk.a, layers: early.clouds.length, moving: a.host.querySelectorAll(".gx-fire__cloud canvas").length && [...a.host.querySelectorAll(".gx-fire__cloud canvas")].every((cv) => cv.getAnimations().length === 1), stillWhenReduced: [...b.host.querySelectorAll(".gx-fire__cloud canvas")].every((cv) => cv.getAnimations().length === 0) && stillOne.clouds.every((q) => q.x === 0), clipped: [...a.host.querySelectorAll(".gx-fire__cloud")].every((e) => /polygon/.test(e.style.clipPath)), clearingLayers: make("clearing", true).wood.layers.clouds.length, coat: [coat("clearing"), coat("summit")] };
      a.host.remove(); b.host.remove(); }
    return out;
  }, src);
  chk(r.summit.duskEarly === 1 && r.summit.duskLate === 0, "a night on the summit begins at day's end, and by its middle that picture is gone", JSON.stringify([r.summit.duskEarly, r.summit.duskLate]));
  chk(r.summit.layers === 2 && r.summit.moving && r.summit.clipped && r.summit.stillWhenReduced && r.summit.clearingLayers === 0, "its cloud drifts in two layers, kept beyond the rock's edge, stands still with motion reduced, and is the summit's alone");
  chk(r.summit.coat[1] > r.summit.coat[0] * 1.08, "and what comes to its fire wears a paler coat", r.summit.coat.map((v) => Math.round(v)).join(" to "));
  chk(r.ids.join() === "clearing,river,snow,summit", "four places: the clearing, the river, the snow and the summit", r.ids.join(", "));
  chk(new Set([r.sum.clearing, r.sum.river, r.sum.snow, r.sum.summit]).size === 4 && r.sum.none === r.sum.clearing, "each paints a picture of its own, and the clearing is what is painted when no place is named");
  chk(Object.values(r.ms).every((ms) => ms < 250), "each kept picture is painted in under a quarter of a second", JSON.stringify(r.ms));
  chk(r.moved.full > r.moved.reduced + 60 && r.moved.reduced <= r.moved.clearingReduced, "snow falls in the snow, and not with motion reduced: then it draws no more than the clearing does", JSON.stringify(r.moved));
  chk(r.ring.river > r.ring.clearing + 20, "at the river what wades has rings round its feet", JSON.stringify(r.ring));
  chk(!errors.length, "no error", errors.join("; "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
