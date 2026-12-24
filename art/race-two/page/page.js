/* The trial of a race of two: both at once on the two halves of one keyboard,
   or by turns on the whole of it. */
import { createRoad } from "../../course/road.js";
import { createTunes } from "../../course/tunes.js";
import { outfitSvgWith } from "../../../lib/og/outfit-core.js";
import goggles from "../../../lib/og/depot-items/head-goggles.js";
import straw from "../../../lib/og/depot-items/head-straw.js";
import { RACE, WARM, LATE, HALVES, LEFT, RIGHT, BOTH, sideOf, picker, paceOf, usualOf, roadOf, said } from "../rules.js";

const $ = (s) => document.querySelector(s), ITEMS = { "head-goggles": goggles, "head-straw": straw }, headOf = (o) => outfitSvgWith((id) => ITEMS[id], o);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(hover: none) and (pointer: coarse)").matches, tunes = createTunes();
const LOOK = [{ headOf, who: "gorilla", band: "gold", worn: ["head-straw"] }, { headOf, who: "gorilla", band: "blue", worn: ["head-goggles"] }], PAINTS = ["#e0a02a", "#2f6fae"];
const root = $("#two"), stage = $(".stage"), scene = $(".scene"), field = $("#field");
const P = [0, 1].map((i) => ({ i, el: $(`#p${i}`), word: $(`#p${i} .word`), next: $(`#p${i} .next`), board: $(`#p${i} .board`), name: $(`#n${i}`), paces: [], usual: 0, words: null, now: "", then: "", at: 0, n: 0, first: 0, lastKey: 0, home: 0, log: [], wrong: false }));
let road = null, mode = "together", phase = "start", ms = 0, count = 0, raf = 0, last = 0, turn = 0, plan = [], homes = 0, over = 0, trainHome = false, held = false;
const together = () => mode === "together", mine = (i) => together() || turn === i, nameOf = (i) => P[i].name.value.trim() || ["Left", "Right"][i];
const set = (s) => { phase = s; root.dataset.phase = s; root.dataset.mode = mode; root.dataset.turn = together() ? "" : turn; };

/* ---- the plates ---- */
function boards() {
  for (const p of P) {
    p.board.replaceChildren(...(together() || phase === "start" ? HALVES[p.i] : [0, 1, 2].map((r) => HALVES[0][r] + HALVES[1][r])).map((row, r) => {
      const d = document.createElement("div"); d.className = "row"; d.style.setProperty("--in", [0, 0.25, 0.75][r]);
      for (const ch of row) { const e = document.createElement(touch ? "button" : "span"); e.className = "cap"; e.dataset.ch = ch; e.textContent = ch.toUpperCase(); if (touch) { e.type = "button"; e.tabIndex = -1; e.addEventListener("pointerdown", (v) => { v.preventDefault(); press(ch); }); } d.append(e); }
      return d;
    }));
  }
}
function fresh(p) { p.now = p.then || p.words(); p.then = p.words(); p.at = 0; paint(p); }
function paint(p) {
  p.word.replaceChildren(...[...p.now].map((c, i) => { const s = document.createElement("span"); s.textContent = c; s.className = i < p.at ? "done" : i === p.at ? (p.wrong ? "cur bad" : "cur") : ""; return s; }));
  p.next.textContent = p.then; const want = live(p) ? p.now[p.at] : "";
  for (const e of p.board.querySelectorAll(".cap")) e.classList.toggle("lit", e.dataset.ch === want);
}
const live = (p) => (phase === "warm" || phase === "race") && mine(p.i) && !p.home;

/* ---- a key ---- */
function press(raw) {
  const ch = raw.toLowerCase(); if (phase === "hand") { go(); return; } if (held) { hold(false); return; } if (count > 0 || (phase !== "warm" && phase !== "race")) return;
  const i = together() ? sideOf(ch) : turn; if (i < 0) return; const p = P[i]; if (!live(p)) return;
  if (ch !== p.now[p.at]) { if (/^[a-z]$/.test(ch)) { p.wrong = true; road.wrong(i); tunes.wrong(); paint(p); } return; }
  p.wrong = false; p.at++; p.n++; p.first ||= ms; p.lastKey = ms; p.log.push(ms); road.key(i, p.n); tunes.key(i ? 1 : -1);
  if (phase === "race" && p.n >= p.road) { arrive(p); return; }
  if (p.at >= p.now.length) { road.word(i); tunes.word(1); fresh(p); } else paint(p);
}
function arrive(p) { if (p.home) return; p.home = ms; p.beat = !trainHome; homes++; road.home(p.i, p.place ?? homes); tunes[p.beat ? "won" : "green"](); p.at = 0; p.now = ""; p.then = ""; paint(p); }

/* ---- the race ---- */
const legs = () => (together() ? (P[0].usual ? [["race", 0]] : [["warm", 0], ["race", 0]]) : [...(P[0].usual ? [] : [["warm", 0], ["warm", 1]]), ["race", 0], ["race", 1]]);
function start() {
  tunes.on("race"); for (const p of P) { p.log = []; p.home = 0; p.beat = false; p.then = ""; p.old = null; p.place = undefined; } plan = legs(); homes = 0; next();
}
function next() {
  const leg = plan.shift(); if (!leg) return finish(); const [kind, t] = leg; turn = t; set(together() || (kind === "warm" && t === 0 && touch === false) ? "ready" : "hand"); root.dataset.kind = kind; boards(); if (phase === "hand") { road.reset(); road.stepAt(0.016, [0, 0], 0); road.draw(); }
  $("#say").textContent = ""; $(".who").textContent = together() ? "" : nameOf(t); for (const p of P) { p.word.textContent = p.next.textContent = ""; }
  if (phase === "ready") go(); else focus();
}
function go() {
  const kind = root.dataset.kind; ms = 0; over = 0; trainHome = false; homes = 0; road.reset(); set(kind); boards(); count = 3.01; root.dataset.count = "";
  for (const p of P) { if (!mine(p.i)) continue; p.n = p.first = p.lastKey = p.at = p.home = 0; p.log = []; p.wrong = false; p.then = ""; p.words = picker(together() ? [LEFT, RIGHT][p.i] : BOTH, p.usual && p.usual < 1.6 ? 5 : 9); if (kind === "race") p.road = roadOf(p.usual); fresh(p); }
  /* By turns, the one who went first drives again as they did. */
  if (!together() && kind === "race" && turn === 1) { P[0].old = P[0].log.slice(); P[0].was = P[0].home; P[0].home = 0; }
  $(".cue").textContent = kind === "warm" ? "Warm up" : "Beat the train"; focus(); fit(); run();
}
function warmed() {
  for (const p of P) if (mine(p.i)) { p.paces.push(paceOf(p.n, (p.lastKey - p.first) / 1000)); p.usual = usualOf(p.paces); p.n = 0; } next();
}
function share(p) {
  if (phase === "warm") return mine(p.i) ? p.n * 0.0042 : 0;
  if (together() || mine(p.i)) return Math.min(1, p.n / p.road);
  if (p.old) return Math.min(1, p.old.filter((t) => t <= ms).length / p.road); return 0;
}
function frame(dt) {
  if (count > 0) { const was = Math.ceil(count); count -= dt * 1.5; const now = Math.max(0, Math.ceil(count)); if (now !== was) { root.dataset.count = now || ""; tunes.count(!now); } road.stepAt(dt, [0, 0], 0); road.draw(); tunes.drive(0.05); if (count <= 0) for (const p of P) paint(p); return; }
  ms += dt * 1000; const t = ms / 1000, tr = phase === "race" ? t / RACE : 0;
  if (phase === "race" && !trainHome && tr >= 1) { trainHome = true; tunes.horn(0.75, 0.4); }
  if (!together() && turn === 1 && P[0].old && P[0].was && ms >= P[0].was && !P[0].home) { P[0].home = P[0].was; homes++; road.home(0, homes); }
  road.stepAt(dt, P.map(share), phase === "race" ? tr : -1); road.draw(); tunes.drive(Math.min(1, road.state.v / 420), road.state.near);
  $(".left").style.setProperty("--p", phase === "warm" ? Math.max(0, 1 - t / WARM) : 0);
  if (phase === "warm" && t >= WARM) { halt(); warmed(); return; }
  if (phase !== "race") return; const all = together() ? P.every((p) => p.home) : P[turn].home && (turn === 0 || P[0].home || !P[0].was);
  if (all || t > RACE * LATE) { over ||= ms; for (const p of P) if (mine(p.i) && !p.home) arrive(p); if (ms - over > (together() || turn ? 2600 : 1500)) { halt(); next(); } }
}
function finish() {
  for (const p of P) { if (p.log.length > 4) { p.paces.push(paceOf(p.log.length, (p.log[p.log.length - 1] - p.log[0]) / 1000)); p.usual = usualOf(p.paces); } if (!together() && p.i === 0) p.home = p.was || p.home; }
  const line = said([nameOf(0), nameOf(1)], P.map((p) => p.beat)); set("end"); tunes.off(); $(".told").textContent = line; $("#say").textContent = line;
  fit(); $("#again").focus({ preventScroll: true });
}

/* ---- the clock, the room, and the hands ---- */
function run() { cancelAnimationFrame(raf); last = performance.now(); const loop = (t) => { const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t; raf = requestAnimationFrame(loop); if (!held) frame(dt); }; raf = requestAnimationFrame(loop); }
function halt() { cancelAnimationFrame(raf); raf = 0; }
function hold(v) { if (phase !== "warm" && phase !== "race") return; held = v; root.classList.toggle("held", v); tunes.hold(v); if (!v) focus(); }
const focus = () => { if (touch && innerWidth < 700) field.focus({ preventScroll: true }); else document.activeElement && document.activeElement !== document.body && document.activeElement.blur(); };
function fit() {
  const narrow = innerWidth < 700, room = visualViewport ? visualViewport.height : innerHeight, foot = Math.max($(".plates").offsetHeight, $(".end").offsetHeight, 190), h = Math.round(Math.max(170, Math.min(narrow ? 400 : 560, room - foot - (narrow ? 12 : 92))));
  stage.style.height = h + "px"; if (road) { road.resize(stage.clientWidth, h, devicePixelRatio || 1); road.draw(); }
}
function make() {
  road = createRoad(scene, { chars: 190, hour: "gold", own: LOOK[0], reduced, pair: { paints: PAINTS, other: LOOK[1] } });
  road.stepAt = (dt, cars, train) => road.step(dt, { cars, train: Math.max(-0.2, train) }); boards(); fit(); road.stepAt(0.016, [0, 0], 0.03);
  let n = 0; const wait = setInterval(() => { road.stepAt(0.001, [0, 0], 0.03); if (phase === "start") road.draw(); if (++n > 14) clearInterval(wait); }, 90);
}
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input:not(#field)") || phase === "start" || phase === "end") return;
  if (e.key === "Escape") { halt(); tunes.off(); hold(false); road.reset(); set("start"); boards(); fit(); road.stepAt(0.016, [0, 0], 0.03); road.draw(); return; }
  if (e.target === field && touch) return; if (e.key === " ") e.preventDefault(); if (!e.repeat && [...e.key].length === 1) { e.preventDefault(); press(e.key); }
});
field.addEventListener("beforeinput", (e) => { if (e.cancelable) e.preventDefault(); for (const ch of e.data || "") press(ch); });
addEventListener("blur", () => hold(true)); addEventListener("focus", () => held && hold(false)); addEventListener("resize", fit); if (visualViewport) visualViewport.addEventListener("resize", fit);
stage.addEventListener("pointerdown", (e) => { if (phase === "hand") { e.preventDefault(); go(); } else if (held) hold(false); });
for (const b of document.querySelectorAll("[data-m]")) b.addEventListener("click", () => { mode = b.dataset.m; for (const p of P) { p.paces = []; p.usual = 0; } for (const o of document.querySelectorAll("[data-m]")) o.setAttribute("aria-pressed", String(o === b)); set("start"); boards(); });
$("#start").addEventListener("click", start); $("#again").addEventListener("click", start);
$("#swap").addEventListener("click", () => { const [a, b] = P; [a.name.value, b.name.value] = [b.name.value, a.name.value]; for (const p of P) { p.paces = []; p.usual = 0; } start(); });
$("#sound").addEventListener("click", (e) => { const v = !tunes.isOn; tunes.set(v); e.currentTarget.setAttribute("aria-pressed", String(v)); });
if (touch && innerWidth < 700) { mode = "turns"; $(".modes").hidden = true; }
set("start"); make(); window.__two = { P, get phase() { return phase; }, get road() { return road; }, get ms() { return ms; } };
