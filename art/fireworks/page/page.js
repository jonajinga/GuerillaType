import { SHELLS, SHELL, SETS, C, throwShell, lights, shellFor, lineFor, space, figureOf, FIGURE, LOW, finale } from "../../../src/assets/js/games/fireworks-shells.js";
import { createStage } from "../../../src/assets/js/games/fireworks-stage.js";
import { shellSounds } from "../../../src/assets/js/fx/shell-sound.js";
import square from "../../../src/assets/js/games/scenery/places/square.js";
import rooftops from "../../../src/assets/js/games/scenery/places/rooftops.js";
import castle from "../../../src/assets/js/games/scenery/places/castle.js";
import harbor from "../../../src/assets/js/games/scenery/places/harbor.js";
import lanterns from "../../../src/assets/js/games/scenery/places/lanterns.js";
import fair from "../../../src/assets/js/games/scenery/places/fair.js";
import village from "../../../src/assets/js/games/scenery/places/village.js";
import endless from "../../../src/assets/js/games/scenery/places/endless.js";
import moon from "../../../src/assets/js/games/scenery/places/moon.js";
import mars from "../../../src/assets/js/games/scenery/places/mars.js";
import arches from "../../../src/assets/js/games/scenery/places/arches.js";
import reef from "../../../src/assets/js/games/scenery/places/reef.js";
import polar from "../../../src/assets/js/games/scenery/places/polar.js";
import storm from "../../../src/assets/js/games/scenery/places/storm.js";
import jupiter from "../../../src/assets/js/games/scenery/places/jupiter.js";
import rings from "../../../src/assets/js/games/scenery/places/rings.js";
import volcano from "../../../src/assets/js/games/scenery/places/volcano.js";
import terraces from "../../../src/assets/js/games/scenery/places/terraces.js";
import jungle from "../../../src/assets/js/games/scenery/places/jungle.js";
import neptune from "../../../src/assets/js/games/scenery/places/neptune.js";
import comet from "../../../src/assets/js/games/scenery/places/comet.js";
import nebula from "../../../src/assets/js/games/scenery/places/nebula.js";
const PLACES = { square, rooftops, castle, harbor, lanterns, fair, village, endless, moon, mars, arches, reef, polar, storm, jupiter, rings, volcano, terraces, jungle, neptune, comet, nebula };
let SHELVES = [["Towns", ["square", "rooftops", "castle"]], ["Water", ["harbor", "lanterns", "endless", "reef", "storm", "volcano"]], ["Hills and mountains", ["fair", "village", "arches", "polar", "terraces", "jungle"]], ["Other worlds", ["moon", "mars", "jupiter", "rings", "neptune", "comet", "nebula"]]];
/* The first sixteen are in the game. The six new ones are not yet counted for flashes. */
const NEW = true; if (!NEW) for (const v of SHELVES) v[1] = v[1].filter((i) => ["square", "harbor", "fair", "endless"].includes(i));
const OPENING = { square: "clock", harbor: "sailboat", fair: "big-wheel", endless: "milky-way" };
import { createScenery } from "../../../src/assets/js/games/scenery/engine.js";
import { mulberry32 } from "../../../src/assets/js/util/rng.js";
const GROUPS = Object.freeze([["round", "Round"], ["rings", "Rings"], ["falling", "Falling"], ["trees", "Trees"], ["turning", "Turning"], ["breaking", "Breaking"], ["sparkling", "Sparkling"], ["pictures", "Pictures"], ["town", "Town square's own"], ["harbor", "Harbor's own"], ["fair", "Hill fair's own"], ["endless", "Endless's own"], ["ground", "From the ground"], ["stars", "Constellations"]]);
const $ = (id) => document.getElementById(id), box = $("sky");
const dice = () => mulberry32(Math.floor(Math.random() * 2 ** 31));
let place = "square", hour = "night", season = "summer", weather = "clear", named = true, passing = 0, pass = 0, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, sound = true, stage = null, ctx = null, mix = null, busy = false, lastGlow = -9, last = null, seen = new Set(), typed = [], over = 0;
const say = (t) => { $("said").textContent = t; };
function build() { if (stage) stage.remove(); lastGlow = -9; over = 0; stage = createStage(box, { place: PLACES[place], hour, season, weather, reduced }); }
/* Another place or hour, without a break in the show. */
function go(o) { place = o.place ?? place; hour = o.hour ?? hour; season = o.season ?? season; weather = o.weather ?? weather; lastGlow = -9; stage.move({ place: PLACES[place], hour, season, weather }); $("where").textContent = PLACES[place].name; alive(); for (const [g, v] of [["place", place], ["hour", hour], ["season", season], ["weather", weather]]) document.querySelectorAll(`[data-${g}]`).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset[g] === v))); }
function hear() { if (!sound || reduced) return null; ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); mix = mix || shellSounds(ctx, { width: box.clientWidth }); return mix; }
function hush() { if (mix) { mix.stop(); mix = null; } }
function up(events) {
  if (reduced) { stage.still(events); return; }
  const now = stage.now; lastGlow = lights(events, lastGlow - now) + now;
  stage.send(events);
  const m = hear(); if (m) { const base = ctx.currentTime + 0.03; for (const e of events) m.add(e, base + e.t); }
  alive();
}
/* The place lives by itself while it is on the screen. */
let inView = true; new IntersectionObserver((v) => { inView = v[0].isIntersecting; if (inView) alive(); }).observe(box);
function alive() { if (busy || reduced || window.__fwHold) return; busy = true; let p = performance.now(); const f = (n) => { if (reduced || !inView || document.hidden) { busy = false; return; } const dt = Math.min(0.05, (n - p) / 1000); p = n; stage.step(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) alive(); });
function mark(id) { seen.add(id); const b = document.querySelector(`[data-shell="${id}"]`); if (b) b.classList.add("seen"); $("book").textContent = `${seen.size} of ${SHELLS.length} seen`; }
function where(id) { const { w, h, u, foot, at } = stage.size, tall = ["willow", "silver-willow", "brocade", "horsetail", "golden-rain"].includes(id); return { w, h, u, foot, at, x: w * (0.5 + (Math.random() - 0.5) * (SHELL[id].group === "ground" ? 0.3 : 0.24)), y: h * (tall ? 0.24 : 0.3) }; }
const myWord = () => { const v = $("word").value.replace(/[^A-Za-z]/g, "").slice(0, 12); return v || "bravo"; };
function one(id, o = {}) {
  const at = { ...where(id), ...o }, rand = dice(), colors = o.colors || SETS[Math.floor(rand() * SETS.length)];
  const ev = throwShell(id, { t: 0, rand, colors, size: o.size || 1.15, named, word: o.word || myWord(), wind: (Math.random() - 0.5) * 24, letter: o.letter || "GUERILLATYPE"[Math.floor(Math.random() * 12)], ...at, lift: o.lift || 0 });
  up(ev); mark(id); return colors;
}
$("list").innerHTML = GROUPS.map(([g, name]) => `<section><h3>${name}</h3><div class="shells">${SHELLS.filter((s) => s.group === g).map((s) => `<button data-shell="${s.id}"><b>${s.name}</b></button>`).join("")}</div></section>`).join("");
$("list").onclick = (e) => { const b = e.target.closest("[data-shell]"); if (!b) return; last = b.dataset.shell; const mine = Object.entries({ bandstand: 'square', 'pier-fall': 'harbor', skaters: 'harbor', 'wheel-rim': 'fair', 'viaduct-fall': 'endless' }).find(([k]) => k === last); if (mine && place !== mine[1]) go({ place: mine[1] }); one(last); say(`${SHELL[last].name}. Press again for another; no two are the same.`); };
$("again").onclick = () => { last = last || "peony"; one(last); say(SHELL[last].name); };
$("any").onclick = () => { const fresh = SHELLS.filter((s) => !seen.has(s.id)), from = fresh.length ? fresh : SHELLS; last = from[Math.floor(Math.random() * from.length)].id; one(last); say(`${SHELL[last].name}.`); };
/* every shell in turn */
let tour = 0; $("tour").onclick = () => { if (tour) { clearInterval(tour); tour = 0; $("tour").textContent = "Show me all of them"; return; } let i = 0; const go = () => { const s = SHELLS[i++]; if (!s) { $("tour").click(); return; } last = s.id; one(s.id); say(`${i} of ${SHELLS.length}: ${s.name}.`); }; go(); tour = setInterval(go, reduced ? 1800 : 2300); $("tour").textContent = "Stop"; };
/* typing */
const LINES = ["The baker sets out nine quiet lanterns.", "Everybody on the bridge looks up at once.", "A small jazz band plays beside the fountain.", "Grandmother remembers every firework by name."];
let firstLong = 0, line = 0, wi = 0, ci = 0, bad = false, chain = 0, clean = 0, words = [], began = 0, lineBad = false;
function setLine() { words = LINES[line % LINES.length].split(" "); firstLong = words.findIndex((v) => { const n = v.replace(/[^A-Za-z]/g, "").length; return n > 3 && figureOf(n, Math.random); }); wi = 0; ci = 0; bad = false; clean = 0; began = 0; paint(); }
function paint() { $("line").innerHTML = words.map((v, i) => `<span class="${i < wi ? "done" : ""}">${[...v].map((c, j) => `<i class="${i < wi || (i === wi && j < ci) ? "d" : i === wi && j === ci ? "n" : ""}">${c}</i>`).join("")}</span>`).join(" "); }
let forming = null, sent = [];
/* The first long word of a line lights a constellation, a letter to a star. */
function form(word) {
  const plain = word.replace(/[^A-Za-z]/g, ""), f = plain.length > 3 && figureOf(plain.length, Math.random); if (!f || reduced) return;
  const { w, h, u } = stage.size, born = f.stars.map(() => Infinity), order = f.stars.map((v, i) => [v[2], i]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const e = { kind: "constellation", t: 0, lift: 0, bare: true, x: w * 0.5, y: h * 0.28, r: Math.min(u * 0.24, w * 0.4), life: 60, stars: f.stars, links: f.links, name: named ? f.name : "", born }; forming = { f, born, order, n: 0, t0: stage.now, e }; stage.send([e]);
}
function star() { if (!forming || forming.n >= forming.order.length) return; const a = stage.now - forming.t0; forming.born[forming.order[forming.n++]] = a; const m = hear(); if (m) m.add({ kind: "constellation", x: box.clientWidth / 2, lift: 0, stars: [[0, 0, 3.6 - forming.n * 0.35]] }, ctx.currentTime + 0.01); }
function sendWord(word, fast, first) {
  const plain = word.replace(/[^A-Za-z]/g, "");
  if (first && forming) { const f = forming; mark("sky-" + f.f.id); say(`${f.f.name}: a letter to a star.`); typed.push({ id: "sky-" + f.f.id, word: plain, colors: SETS[0] }); forming = null; stage.forget && stage.forget(f.e, stage.now - f.t0 + 3.2); return; }
  const r = shellFor(word, { fast, chain, place, seen, rand: Math.random }), { w, h, u, foot, at } = stage.size, colors = SETS[Math.floor(Math.random() * SETS.length)];
  const x = w * (0.14 + 0.72 * ((typed.length * 0.618 + 0.2) % 1)), y = h * (0.16 + 0.2 * Math.random());
  const thrown = throwShell(r.id, { t: 0, x, y, w, h, u, foot, at, named, rand: dice(), colors, letter: r.letter || plain.slice(-1), size: 0.8 + Math.min(0.5, plain.length * 0.045), wind: 8, lift: 0.5 }).map((e) => ({ ...e, group: 1 })); sent = space(thrown, { w, u, held: sent.map((v) => ({ ...v, at: v.at - stage.now })).filter((v) => v.at > -1.2) }).map((v) => ({ ...v, at: v.at + stage.now })); up(thrown); mark(r.id);
  if (chain % 3 === 0) stage.cheer(); typed.push({ id: r.id, word: plain, colors, letter: r.letter }); say(`${SHELL[r.id].name}.`);
}
$("type").addEventListener("beforeinput", (e) => {
  e.preventDefault(); const c = e.data; if (!c) return; for (const ch of c) {
    if (!words[wi]) return;
    if (!began) began = performance.now();
    if (wi === firstLong && ci === 0 && !forming && ch === words[wi][0]) form(words[wi]);
    const word = words[wi];
    if (ci >= word.length) { if (ch === " ") { wi++; ci = 0; bad = false; began = performance.now(); paint(); } continue; }
    if (ch !== word[ci]) { bad = true; $("line").classList.add("no"); setTimeout(() => $("line").classList.remove("no"), 160); continue; }
    ci++; if (wi === firstLong && /[A-Za-z]/.test(ch)) star();
    if (ci === word.length) {
      const wpm = (word.length / 5) / Math.max(0.001, (performance.now() - began) / 60000), fast = word.length > 3 && wpm > 95;
      if (!bad) { chain++; clean++; sendWord(word, fast, wi === firstLong && !!forming); } else { if (forming && wi === firstLong) { stage.forget && stage.forget(forming.e, stage.now - forming.t0 + 0.4); forming = null; } chain = 0; say("A wrong key: that one is a dud."); }
      if (wi === words.length - 1) { const { w, h, u, foot, at } = stage.size, id = lineFor(clean / words.length), best = words.map((v) => v.replace(/[^A-Za-z]/g, "")).sort((a, b) => b.length - a.length)[0]; up(throwShell(id, { t: 0.35, x: w * (0.3 + 0.4 * Math.random()), y: h * 0.36, w, h, u, foot, at, word: best, rand: dice() })); mark(id); stage.cheer(2); line++; setTimeout(setLine, 500); }
    }
    paint();
  } $("type").value = "";
});
$("type").onfocus = () => $("typing").classList.add("on"); $("type").onblur = () => $("typing").classList.remove("on"); $("line").onclick = () => $("type").focus();
$("finale").onclick = () => {
  const { w, h, u, foot, at } = stage.size;
  const from = typed.length >= 4 ? typed : "Everybody on the bridge looks up as the harbor lights go out".split(" ").map((word, i) => ({ word, id: shellFor(word, { chain: i, place, rand: Math.random, seen: new Set() }).id, colors: SETS[(i * 5) % SETS.length] }));
  if (reduced) { stage.still(throwShell("brocade", { x: w / 2, y: h * 0.34, w, h, u, foot, at, rand: dice(), size: 2 })); say("With less motion the finale is one great still shell."); return; }
  hush(); stage.clear(); lastGlow = -9; const f = finale(from, { w, h, u, foot, at, place, rand: dice() }); over = stage.now + f.lasts; up(f.events);
  say(typed.length >= 4 ? `Made from the ${typed.length} words you typed. The word it writes is your longest clean one.` : "Made from a sample sentence. Type a line below first, and it is made from yours."); $("box").scrollIntoView({ block: "nearest" });
};
$("stop").onclick = () => { hush(); if (tour) $("tour").click(); stopPass(); forming = null; over = 0; lastGlow = -9; stage.clear(); say("Stopped."); };
const press = (g, b) => document.querySelectorAll(`[data-${g}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
SHELVES = SHELVES.filter((v) => v[1].length); if (!NEW) $("six").remove();
$("places").innerHTML = SHELVES.map(([n, ids]) => `<span role="group" aria-label="${n}">${ids.map((i) => `<button data-place="${i}" aria-pressed="${i === place}">${PLACES[i].name}</button>`).join("")}</span>`).join("");
const visit = (id) => { stopPass(); go({ place: id }); one(OPENING[id] || ["willow", "peony", "chrysanthemum", "crossette"][Math.floor(Math.random() * 4)]); };
document.querySelectorAll("[data-place]").forEach((b) => (b.onclick = () => visit(b.dataset.place)));
$("surprise").onclick = () => { const all = Object.keys(PLACES).filter((i) => i !== place && document.querySelector(`[data-place="${i}"]`)); visit(all[Math.floor(Math.random() * all.length)]); };
$("today").onclick = () => { const d = new Date(), all = Object.keys(PLACES).filter((i) => document.querySelector(`[data-place="${i}"]`)), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); visit(all[n % all.length]); say(`Today's place: ${PLACES[place].name}.`); };
for (const g of ["hour", "season", "weather"]) document.querySelectorAll(`[data-${g}]`).forEach((b) => (b.onclick = () => { stopPass(); go({ [g]: b.dataset[g] }); }));
/* Endless, passing through its hours and seasons, a few seconds to each. */
const stopPass = () => { clearInterval(passing); passing = 0; $("pass").textContent = "Pass the hours and seasons"; };
$("pass").onclick = () => { if (passing) { stopPass(); return; } const P = PLACES.endless.passes; pass = 0; const next = () => { const p = P[pass++ % P.length]; go({ place: "endless", weather: "clear", ...p }); say(`${p.hour[0].toUpperCase() + p.hour.slice(1)}, ${p.season}${p.weather ? ", " + p.weather : ""}.`); one(["willow", "harlequin", "crossette", "peony"][pass % 4]); }; next(); passing = setInterval(next, 6500); $("pass").textContent = "Stop passing"; };
$("named").onclick = () => { named = !named; $("named").setAttribute("aria-pressed", String(named)); one("sky-gorilla"); };
$("setpiece").onclick = () => one("set-piece");
if (NEW) for (const id of ["volcano", "terraces", "jungle", "neptune", "comet", "nebula"]) { const f = document.createElement("figure"); f.className = "one"; const c = document.createElement("canvas"), v = document.createElement("canvas"); c.width = v.width = 1240; c.height = v.height = 620; const q = createScenery(PLACES[id], { w: 1240, h: 620, dpr: 1, hour: "night" }), x = c.getContext("2d"); q.sky(x); for (let i = 0; i < 2; i++) q.draw(v.getContext("2d"), 3, 0.03, { under: [c, c] }); x.drawImage(v, 0, 0); f.append(c); f.insertAdjacentHTML("beforeend", `<figcaption>${PLACES[id].name} <button>Go there</button></figcaption>`); f.querySelector("button").onclick = () => { visit(id); $("box").scrollIntoView({ block: "start" }); }; f.querySelector("button").setAttribute("aria-label", `Go to ${PLACES[id].name}`); $("new").append(f); }
$("sound").onclick = () => { sound = !sound; if (!sound) hush(); $("sound").setAttribute("aria-pressed", String(sound)); };
$("less").onclick = () => { reduced = !reduced; hush(); $("less").setAttribute("aria-pressed", String(reduced)); build(); one(last || "peony"); };
$("less").setAttribute("aria-pressed", String(reduced));
$("full").onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $("box").requestFullscreen && $("box").requestFullscreen(); if (p && p.catch) p.catch(() => say("This window does not allow full screen.")); };
new ResizeObserver(() => { if (stage && box.clientWidth && (stage.size.w !== box.clientWidth || stage.size.h !== box.clientHeight)) stage.resize(box.clientWidth, box.clientHeight); }).observe(box);
build(); setLine(); alive(); $("book").textContent = `0 of ${SHELLS.length} seen`; $("count").textContent = String(SHELLS.length); $("many").textContent = NEW ? "twenty-two" : "four";
window.__fw = { one, word: (v, c = 1) => { chain = c; sendWord(v, c % 5 === 0); }, place: (v) => document.querySelector(`[data-place="${v}"]`).click(), finale: () => $("finale").click(), get stage() { return stage; }, SHELLS };
