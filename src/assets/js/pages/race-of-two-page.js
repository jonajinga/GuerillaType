/* A race of two, on the page (src/race-of-two.njk). Whose key it is, which
   words they get, how long their road is, and what is said at the end are
   games/two/rules.js. This shows the road (games/course/road-two.js), listens to
   one keyboard for two people, and gives each their words.

   Nothing here is counted, saved as a run, or sent. The two names stay on
   this computer; a usual speed lives as long as the page. */
import { getActive } from "../profiles.js";
import { createRoadForTwo } from "../games/course/road-two.js";
import { createTunes } from "../games/course/tunes.js";
import { figureSvgWith } from "../og/figure.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { shownPicture } from "../social/my-picture.js";
import { ownWorn } from "../social/worn.js";
import { loadWords, typesLetter } from "../games/words.js";
import PLAIN from "../games/two/words.js";
import { RACE, WARM, LATE, halvesOf, wordsFor, sideOf, picker, judge, loses, paceOf, usualOf, roadOf, said, readTwo, keepTwo } from "../games/two/rules.js";
import { gameSoundPrefs, GAME_VOLUME } from "../games/sounds.js";
import { createEmulator } from "../engine/layout-emulation.js";
import { getLayout } from "../engine/layouts.js";
import { inChildRoom } from "../room.js";
import { reducedMotion } from "../util/motion.js";
import { setRunning } from "../util/run-state.js";
import { writePreference } from "../util/pref-write.js";

const $ = (id) => document.getElementById(id);
const root = $("duo"), stage = $("duo-stage"), field = $("duo-field"), prefs = () => (getActive() || {}).preferences || {};
const chosen = ((getActive() || {}).settings || {}).layout, layout = getLayout(chosen) ? chosen : "qwerty", halves = halvesOf(layout);
/* A tablet or a phone with no keyboard of its own: on a wide one the drawn
   keys are pressed, and on a narrow one the phone's keyboard types. */
const touch = matchMedia("(hover: none) and (pointer: coarse)").matches, small = touch && Math.min(innerWidth, innerHeight) < 600;
const PAINTS = ["#e0a02a", "#2f6fae"], BUSY = 90;

const P = [0, 1].map((i) => ({ i, el: $(`duo-p${i}`), name: $(`duo-n${i}`), word: $(`duo-p${i}`).querySelector(".duo__word"), next: $(`duo-p${i}`).querySelector(".duo__next"), keys: $(`duo-p${i}`).querySelector(".duo__keys"), usual: 0, paces: [], now: "", then: "", log: [], down: new Set(), pressed: -1e9 }));
let road = null, how = "together", phase = "start", kind = "", turn = 0, plan = [], ms = 0, count = 0, raf = 0, last = 0, homes = 0, over = 0, trainHome = false, held = false, lost = 0, pools = null, all = PLAIN, looks = null;
const kept = readTwo();
const sound = gameSoundPrefs(prefs()), tunes = createTunes({ level: 0.32 * (sound.volume / GAME_VOLUME) });
const together = () => how === "together", mine = (i) => together() || turn === i, nameOf = (i) => P[i].name.value.trim(), calledOf = (i) => nameOf(i) || ["Gold", "Blue"][i];
const live = (p) => (phase === "warm" || phase === "race") && mine(p.i) && !p.home;
function set(s) { phase = s; Object.assign(root.dataset, { phase: s, how, turn: together() || s === "start" ? "" : String(turn) }); $("duo-end").hidden = s !== "end"; const on = s !== "start" && s !== "end"; document.documentElement.toggleAttribute("data-story-run", on); setRunning(on); }

/* A phone's own keys come up at a tap. */
if (touch) $("duo-press").textContent = "Tap here";

/* ---- the plates ---- */
function drawKeys() {
  for (const p of P) {
    const rows = together() ? halves[p.i] : halves[0].map((r, j) => [...r, ...halves[1][j]]);
    p.keys.replaceChildren(...rows.map((row, j) => {
      const d = document.createElement("div"); d.className = "duo__row"; d.style.setProperty("--in", [0, 0.25, 0.75][j]);
      d.append(...row.map(({ ch }) => { const e = document.createElement(touch ? "button" : "span"); e.className = "duo__cap"; e.dataset.ch = ch; e.textContent = ch.toLocaleUpperCase(); if (touch) { e.type = "button"; e.tabIndex = -1; e.addEventListener("pointerdown", (v) => { v.preventDefault(); if (phase === "hand" || held) wake(); else type(p, ch); }); } return e; }));
      return d;
    }));
  }
}
function paint(p) {
  p.word.replaceChildren(...[...p.now].map((c, i) => { const s = document.createElement("span"); s.textContent = c; s.className = i < p.at ? "is-done" : i === p.at ? (p.wrong ? "is-now is-wrong" : "is-now") : ""; return s; }));
  p.next.textContent = p.then; const want = live(p) ? [...p.now][p.at] : "";
  for (const e of p.keys.querySelectorAll(".duo__cap")) e.classList.toggle("is-lit", !!want && typesLetter(e.dataset.ch, want));
}
function deal(p) { p.now = p.then || p.pick(); p.then = p.pick(); p.at = 0; }

/* ---- a key ---- */
const busy = (p) => together() && (P[1 - p.i].down.size > 0 || ms - P[1 - p.i].pressed < BUSY);
function type(p, ch) {
  if (count > 0 || !live(p)) return;
  p.pressed = ms;
  const did = judge([...p.now].slice(p.at).concat([...p.then]), (want) => !!want && typesLetter(ch, want), busy(p));
  if (!did) { if (/^\p{L}$/u.test(ch)) { p.wrong = true; road.wrong(p.i); tunes.wrong(); paint(p); } return; }
  if (did === 2) lost++;
  for (let n = 0; n < did && live(p); n++) letter(p);
  paint(p);
}
function letter(p) {
  p.wrong = false; p.at++; p.n++; p.first ??= ms; p.lastKey = ms; p.log.push(ms); road.key(p.i, p.n); tunes.key(p.i ? 1 : -1);
  if (phase === "race" && p.n >= p.road) { arrive(p); return; }
  if (p.at >= [...p.now].length) { road.word(p.i); tunes.word(1); deal(p); }
}
function arrive(p) { p.home = ms; p.beat = !trainHome; road.home(p.i, ++homes); tunes[p.beat ? "won" : "green"](); p.at = 0; p.now = p.then = ""; paint(p); }

/* ---- one drive after another ---- */
function start() {
  names(); lost = 0; if (soundOn()) tunes.on("race");
  for (const p of P) Object.assign(p, { log: [], old: null, was: 0, home: 0, beat: false, n: 0 });
  const warm = !P[0].usual; plan = together() ? [...(warm ? [["warm", 0]] : []), ["race", 0]] : [...(warm ? [["warm", 0], ["warm", 1]] : []), ["race", 0], ["race", 1]]; next();
}
function next() {
  const leg = plan.shift(); if (!leg) { finish(); return; } [kind, turn] = leg;
  if (together()) { set("hand"); go(); return; }
  /* By turns, the next one takes the keyboard and presses a key. */
  set("hand"); drawKeys(); for (const p of P) { p.now = p.then = ""; paint(p); } road.reset(); step(0.016, [0, 0], 0); road.draw(); fit();
  $("duo-who").textContent = calledOf(turn); $("duo-say").textContent = `${calledOf(turn)}, ${touch ? "tap here" : "press any key"}.`; focus();
}
function go() {
  ms = 0; over = 0; homes = 0; trainHome = false; if (!together() && kind === "race" && turn === 1) Object.assign(P[0], { old: P[0].log, was: P[0].home, home: 0 });
  road.reset(); set(kind); drawKeys(); count = 3.01; root.dataset.count = "3"; $("duo-count").textContent = "3";
  for (const p of P) if (mine(p.i)) { Object.assign(p, { n: 0, at: 0, home: 0, log: [], first: undefined, lastKey: 0, wrong: false, then: "", pick: picker(together() ? pools[p.i] : all, p.usual && p.usual < 1.6 ? 5 : undefined) }); p.down.clear(); if (kind === "race") p.road = roadOf(p.usual); deal(p); paint(p); }
  $("duo-cue").textContent = kind === "warm" ? "Warm up" : "Beat the train"; $("duo-say").textContent = $("duo-cue").textContent; focus(); fit(); scrollTo(0, 0); run();
}
function learn(p, n, from, to) { p.paces.push(paceOf(n, (to - from) / 1000)); p.usual = usualOf(p.paces); }
const share = (p) => (phase === "warm" ? (mine(p.i) ? p.n * 0.0042 : 0) : together() || mine(p.i) ? Math.min(1, p.n / p.road) : p.old ? Math.min(1, p.old.filter((t) => t <= ms).length / p.road) : 0);
const step = (dt, cars, train) => road.step(dt, { cars, train: Math.max(0, train) });
function frame(dt) {
  if (count > 0) { const was = Math.ceil(count); count -= dt * 1.5; const now = Math.max(0, Math.ceil(count)); if (now !== was) { root.dataset.count = $("duo-count").textContent = now || ""; tunes.count(!now); } step(dt, [0, 0], 0); road.draw(); tunes.drive(0.05); return; }
  ms += dt * 1000; const t = ms / 1000, train = phase === "race" ? t / RACE : 0;
  if (phase === "race" && !trainHome && train >= 1) { trainHome = true; tunes.horn(0.75, 0.4); }
  if (P[0].old && P[0].was && ms >= P[0].was && !P[0].home) { P[0].home = P[0].was; road.home(0, ++homes); }
  step(dt, P.map(share), train); road.draw(); tunes.drive(Math.min(1, road.state.v / 420), road.state.near); $("duo-left").style.setProperty("--p", phase === "warm" ? Math.max(0, 1 - t / WARM) : 0);
  if (phase === "warm") { if (t >= WARM) { halt(); for (const p of P) if (mine(p.i)) learn(p, p.n, p.first, p.lastKey); next(); } return; }
  const done = together() ? P.every((p) => p.home) : P[turn].home && (!P[0].old || P[0].home);
  if (done || t > RACE * LATE) { over ||= ms; for (const p of P) if (mine(p.i) && !p.home) arrive(p); if (ms - over > (together() || turn ? 2600 : 1500)) { halt(); next(); } }
}
function finish() {
  for (const p of P) if (p.log.length > 4) learn(p, p.log.length, p.log[0], p.log[p.log.length - 1]);
  const line = said([nameOf(0), nameOf(1)], P.map((p) => p.beat)), few = together() && loses(lost, P[0].log.length + P[1].log.length);
  $("duo-told").textContent = line; $("duo-lost").hidden = $("duo-turns").hidden = !few; set("end"); tunes.off(); field.blur(); fit(); $("duo-told").focus({ preventScroll: true });
}
function leave() { halt(); tunes.off(); held = false; root.classList.remove("is-held"); road.reset(); set("start"); drawKeys(); fit(); step(0.016, [0, 0], 0.03); road.draw(); }

/* ---- the clock, the room, and the hands ---- */
function run() { cancelAnimationFrame(raf); last = performance.now(); const loop = (t) => { const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t; raf = requestAnimationFrame(loop); if (!held) frame(dt); }; raf = requestAnimationFrame(loop); }
function halt() { cancelAnimationFrame(raf); raf = 0; }
function hold(v) { if (v && phase !== "warm" && phase !== "race") return; held = v; root.classList.toggle("is-held", v); for (const p of P) p.down.clear(); tunes.hold(v); if (!v) focus(); }
const wake = () => { if (held) hold(false); else if (phase === "hand") go(); };
function focus() { if (small) field.focus({ preventScroll: true }); else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
function fit() {
  /* The room ends where the bottom bar begins, where there is one. */
  const bar = document.querySelector(".tab-bar"), under = bar && bar.getClientRects().length ? innerHeight - bar.getBoundingClientRect().top - 12 : 0;
  const narrow = innerWidth < 700, room = (visualViewport ? visualViewport.height : innerHeight) - Math.max(0, under), foot = [...root.children].filter((e) => e !== stage && !e.hidden && !/absolute|fixed/.test(getComputedStyle(e).position)).reduce((n, e) => n + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop) + parseFloat(getComputedStyle(e).marginBottom), 0), head = root.getBoundingClientRect().top + scrollY;
  const h = Math.round(Math.max(170, Math.min(narrow ? 400 : 560, room - foot - Math.min(head, 90) - 24))); stage.style.height = `${h}px`; if (road) { road.resize(stage.clientWidth, h, devicePixelRatio || 1); road.draw(); }
}
/* Who drives: the player's own gorilla in what it wears, and beside it
   another in goggles. */
async function gorillas() {
  const p = parsePicture(shownPicture()) || {}, mark = p.kind === "mark" ? p : {}, worn = mark.kind ? ownWorn() : [], own = { who: mark.who, band: mark.band, worn: worn.length ? worn : ["head-straw"] }, other = { who: "gorilla", band: "blue", worn: ["head-goggles"] };
  try { await loadDepotItems([...own.worn, ...other.worn]); } catch { /* plain gorillas will do */ }
  return [own, other].map((o, i) => ({ id: `two${i}`, who: o.who, figureOf: (how) => { try { return figureSvgWith(outfitSvgLoaded, { ...o, ...how }); } catch { return null; } } }));
}
function build() {
  road = createRoadForTwo($("duo-scene"), { drivers: looks, paints: PAINTS, reduced: reducedMotion() }); fit(); step(0.016, [0, 0], 0.03); road.draw();
  /* The drivers' faces are pictures, ready a moment later. */
  let n = 0; const wait = setInterval(() => { if (phase === "start") { step(0.001, [0, 0], 0.03); road.draw(); } if (++n > 14) clearInterval(wait); }, 90);
}
function choose(h) { how = pools && !small ? h : "turns"; for (const b of document.querySelectorAll("[data-how]")) b.setAttribute("aria-pressed", String(b.dataset.how === how)); forget(); set("start"); drawKeys(); fit(); }
const forget = () => { for (const p of P) { p.paces = []; p.usual = 0; } };
const names = () => { if (P.some((p) => p.name.value.trim()) || kept) keepTwo(P.map((p) => p.name.value), how); };
const soundOn = () => gameSoundPrefs(prefs()).on;

addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || phase === "start" || phase === "end" || document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") { e.preventDefault(); leave(); return; } if ((e.key === " " || e.key === "Enter") && e.target.closest && e.target.closest("button,a")) return; if (small && e.target === field) return;
  if (e.key === " ") { e.preventDefault(); if (!e.repeat) wake(); return; }
  if (e.repeat) { if ([...e.key].length === 1) e.preventDefault(); return; }
  const ch = (emulator && emulator.translate(e)) || e.key; if ([...ch].length !== 1) return; e.preventDefault(); if (held || phase === "hand") { wake(); return; }
  const side = together() ? sideOf(e.code) : turn; if (side < 0) return; type(P[side], ch.toLowerCase()); if (together()) P[side].down.add(e.code);
});
addEventListener("keyup", (e) => { for (const p of P) p.down.delete(e.code); });
field.addEventListener("beforeinput", (e) => { if (e.cancelable) e.preventDefault(); for (const ch of e.data || "") { if (held || phase === "hand") wake(); else type(P[turn], ch.toLowerCase()); } });
const emulator = prefs().layoutEmulate ? createEmulator({ getLayoutId: () => layout, isEnabled: () => true }) : null;
addEventListener("blur", () => hold(true)); addEventListener("focus", () => held && hold(false)); document.addEventListener("visibilitychange", () => { if (document.hidden) hold(true); });
addEventListener("resize", fit); if (window.visualViewport) visualViewport.addEventListener("resize", fit);
stage.addEventListener("pointerdown", (e) => { if (held || phase === "hand") { e.preventDefault(); wake(); } });
for (const b of document.querySelectorAll("[data-how]")) b.addEventListener("click", () => choose(b.dataset.how));
$("duo-go").addEventListener("click", start); $("duo-again").addEventListener("click", start); $("duo-change").addEventListener("click", () => { leave(); $("duo-go").focus({ preventScroll: true }); });
$("duo-turns").addEventListener("click", () => { choose("turns"); start(); });
/* The two change places: their names, their gorillas, and their halves. */
$("duo-swap").addEventListener("click", () => { [P[0].name.value, P[1].name.value] = [P[1].name.value, P[0].name.value]; looks.reverse(); forget(); names(); build(); });
if ($("duo-sound")) {
  const btn = $("duo-sound"), show = () => btn.setAttribute("aria-pressed", String(soundOn())); show(); tunes.set(soundOn());
  btn.addEventListener("click", () => { const v = !soundOn(); writePreference("gameSounds", v); if (v && prefs().gameSoundVolume === 0) writePreference("gameSoundVolume", GAME_VOLUME); tunes.set(soundOn()); if (soundOn() && (phase === "warm" || phase === "race")) tunes.on("race"); show(); });
} else tunes.set(false);

{
  const got = await loadWords("two"); all = got.lang === "en" ? PLAIN : got.words.filter((w) => [...w].length >= 2 && [...w].length <= 8); pools = wordsFor(layout, all);
  if (!pools || small) $("duo-how").hidden = true;
  if (kept) P.forEach((p, i) => { p.name.value = kept.names[i]; }); else if (inChildRoom()) P[0].name.value = ((getActive() || {}).name || "").slice(0, 14);
  looks = await gorillas(); choose(kept ? kept.how : "together"); build(); $("duo-go").disabled = false; root.dataset.ready = "";
}
