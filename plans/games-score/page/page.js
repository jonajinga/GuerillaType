/* The trial page of the score. The three games are the site's own files; this
   gives them what the shell (games/shell.js) gives them and no more, and tells
   the score how the round goes. */
import fire from "../../../src/assets/js/games/fire.js";
import boss from "../../../src/assets/js/games/boss.js";
import race from "../../../src/assets/js/games/race.js";
import { gamePlayer, render } from "../../../src/assets/js/games/sounds.js";
import { paceWeight } from "../../../src/assets/js/games/pace.js";
import { plainKey } from "../../../src/assets/js/engine/plain-keys.js";
import { icon } from "../../../src/assets/js/util/icons.js";
import { createScore } from "../score.js";
import { createTunes } from "../../../src/assets/js/games/course/tunes.js";
import { boutSound } from "../../../src/assets/js/games/bout/sound.js";

const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v) => Math.max(0, Math.min(1, v));

/* ---- the score, rendered in a worker ---- */
const worker = new Worker(URL.createObjectURL(new Blob([document.getElementById("worker").textContent], { type: "text/javascript" }))), asked = new Map(); let ask = 0;
worker.onmessage = ({ data }) => { asked.get(data.id)(data.m); asked.delete(data.id); };
const compose = (name) => new Promise((done) => { asked.set(++ask, done); worker.postMessage({ id: ask, name }); });
let sounds = gamePlayer({}, {});
const score = createScore({ bus: (early) => sounds.bus(early), compose });
globalThis.__score = score;

/* ---- each game: its files, and the numbers it gives the score ---- */
const LAIR = { typo: "press", slow: "hill", shift: "forge", back: "lock", dead: "belfry" }, NEXT = ["press", "hill", "forge", "lock", "belfry"];
const SPEED = { 25: "easy", 40: "easy", 60: "medium", 80: "hard", 100: "pro" };
const GAMES = {
  fire: {
    def: fire, mode: () => "short", theme: () => "fire", start: "Keep the fire until dawn",
    read(r) {
      const s = r.snapshot(), on = s.phase === "wave", low = s.logs <= 2 ? 0.2 : 0;
      const near = Math.max(0, ...s.creatures.map((c) => 1 - c.p / (s.light * 1.45)));
      if (s.phase === "out") finish(false);
      return { danger: on ? clamp(near * 1.15 + low) : 0, progress: 0, last: on && (s.logs <= 1 || (s.wave === s.waves && s.creatures.some((c) => c.kind === "elder"))) };
    },
    parts: [["Calm", {}, "calm"], ["Creatures near", { danger: 0.9 }, "near"], ["The last log", { danger: 0.9, last: true }, "last"], ["Dawn", true], ["The fire is out", false]],
  },
  boss: {
    def: boss, mode: () => "battle", theme: () => "press", start: "Beat all five bosses",
    read(r) {
      const s = r.battle.s, id = LAIR[r.battle.boss().id];
      if (s.phase === "fall") score.hush();
      if (s.phase === "arrive" && at !== id) { at = id; score.move(id).then(() => { const n = NEXT[NEXT.indexOf(id) + 1]; if (n) score.warm(n); }); }
      const on = s.phase === "fight";
      return { danger: on && s.wind ? 0.6 + 0.4 * clamp(s.winding / s.windMs) : 0, progress: on ? 1 - s.hp / s.hpMax : 0, last: on && (s.hearts === 1 || (s.at === 4 && s.hp / s.hpMax < 0.3)) };
    },
    parts: [["One drum", {}, "beat"], ["Two drums", { progress: 0.4 }, "more"], ["Three drums", { progress: 0.8 }, "most"], ["It winds up", { progress: 0.8, danger: 1 }, "near"], ["The last heart", { progress: 0.8, danger: 1, last: true }, "last"], ["Win", true], ["Loss", false]],
  },
  race: {
    def: race, mode: () => SPEED[speed()], theme: () => "race", start: "Finish before the other car",
    read(r) {
      const s = r.snapshot(), gap = Math.abs(s.cursor - s.ghostAt);
      if (s.cursor >= s.N) finish(true); else if (s.ghostAt >= s.N) finish(false);
      return { danger: s.cursor > 14 ? clamp(1.2 - gap / 14) : 0, progress: s.cursor / s.N, last: Math.max(s.cursor, s.ghostAt) / s.N > 0.75 };
    },
    parts: [["Calm", {}, "calm"], ["A rival draws level", { danger: 1 }, "near"], ["The last stretch", { danger: 1, last: true }, "last"], ["Win", true], ["Loss", false]],
  },
};
const speed = () => Number($("#speed").value);

/* ---- the stage ---- */
const arena = $("#gx-arena"), stage = $("#gx-stage"), line = $("#gx-line"), input = $("#keys"), stats = $("#gx-stats");
let id = "fire", at = "", round = null, state = "load", ms = 0, last = 0, raf = 0, right = 0, making = 0, W = 0, H = 0, ended = false, heard = 0, listening = false, run = 0, timer = 0, W0 = innerHeight;
const say = (t) => { $("#say").textContent = t; };
const setState = (s) => { state = s; arena.dataset.state = s; document.documentElement.toggleAttribute("data-playing", ["count", "play", "pause"].includes(s)); };
/* The end, heard once: the silence, then the win or the loss. */
function finish(won) { if (ended) return; ended = true; if (!score.end(won)) ended = "own"; }

/* A key's own note in Keep the Fire, whose sparks have no pitch: with the
   score it is one of the chord that sounds. It is made in the key, as today. */
const LINE = [1, 3, 2, 4, 3, 5, 4, 2];
function spark(name, how, by = score) {
  const t = by.tones, b = t && sounds.bus(); if (!b) return false;
  if (/^(spark|hit)/.test(name)) { const hz = 440 * 2 ** ((t[LINE[run++ % 8]] - 69) / 12); render(b.c, b.out, { make: (v) => { v.noise({ band: 2200, ms: 90, peak: 0.07 }); v.tone({ from: hz, ms: 260, peak: 0.13, wave: "triangle" }); v.tone({ from: hz * 2, ms: 90, peak: 0.03 }); } }); return true; }
  if (name === "scatter") { const hz = 440 * 2 ** ((t[1] - 12 - 69) / 12); render(b.c, b.out, { make: (v) => { v.noise({ low: 1500, ms: 190, peak: 0.2 }); v.tone({ from: hz, ms: 300, peak: 0.18, wave: "triangle" }); } }); run = 0; by.word(); return true; }
  return false;
}
const api = {
  stage, line, get width() { return W; }, get height() { return H; }, reduced, get gameMs() { return ms; }, buffer: "", unit: "wpm", pace: 40, weight: 1, rand: null, ticketDay: "",
  hud(k, v, max) { const e = stats.querySelector(`[data-hud="${k}"]`); if (!e) return; const now = max == null ? String(v) : `${v}/${max}`; if (e.dataset.now === now) return; e.dataset.now = now; if (max == null) e.textContent = now; else e.innerHTML = Array.from({ length: max }, (_, i) => `<span class="gx-heart${i < v ? " is-full" : ""}">${icon("heart")}</span>`).join("") + `<span class="visually-hidden">${v} of ${max}</span>`; },
  sound(name, how) { if (id === "fire") { if (name === "dawn") { finish(true); if (ended === true) return true; } if (spark(name, how)) return true; } return sounds.play(name, how); },
  soundBus: (early) => sounds.bus(early), say, nextKey() {}, hint() {}, lost() {}, bump() {}, streak() {}, setBuffer() {}, instead() {}, mark() {},
  end(o) { if (state !== "play") return; setState("ending"); cancelAnimationFrame(raf); queueMicrotask(() => over(o || {})); },
};

function size() { const r = stage.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (round && round.resize && W && H) round.resize(W, H); }
new ResizeObserver(() => { const r = stage.getBoundingClientRect(); if (Math.round(r.width) !== W || Math.round(r.height) !== H) size(); }).observe(stage);

/* A new round, standing still behind Start. */
async function make() {
  const mine = ++making, g = GAMES[id]; cancelAnimationFrame(raf); clearTimeout(timer); setState("load");
  if (round && round.destroy) round.destroy(); round = null; stage.innerHTML = ""; $("#gx-typed").innerHTML = ""; $("#gx-typed").removeAttribute("style"); line.removeAttribute("data-bad"); $("#over").hidden = true;
  ms = 0; right = 0; ended = false; at = ""; run = 0; api.pace = speed(); api.weight = paceWeight(api.pace);
  stats.innerHTML = g.def.hud(g.mode()).map((h) => `<div class="gx-stat"><dt class="gx-stat__label">${esc(h.label)}</dt><dd class="gx-stat__value" data-hud="${h.id}">${h.hearts ? "" : "0"}</dd></div>`).join("");
  const s = document.createElement("div"); const r = stage.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height);
  const made = await g.def.create(api, g.mode()); if (mine !== making) { if (made && made.destroy) made.destroy(); return false; }
  round = made; size(); round.paintLine("", false); setState("start"); score.theme(g.theme());
  const still = () => { if (mine === making && state === "start") { try { if (id === "fire" && !still.done) { still.done = true; for (let i = 0; i < 24; i++) round.frame(33, 0, i === 23); } else round.frame(0.01, 0, true); } catch { /* it is not ready to be seen */ } } }; still(); setTimeout(still, 350); setTimeout(still, 1000);
  return true;
}
async function choose(next) { quiet(); id = next; for (const b of all("[data-game]")) b.setAttribute("aria-pressed", String(b.dataset.game === id)); $("#speed").options[0].disabled = id === "race"; if (id === "race" && speed() < 40) $("#speed").value = "40"; $("#start b").textContent = GAMES[id].start; parts(); location.hash !== "#" + id && history.replaceState(null, "", "#" + id); await make(); }

async function start() {
  quiet(); const again = state === "end";
  sounds = gamePlayer(GAMES[id].def.sounds, {});
  input.value = ""; setState("count"); input.focus({ preventScroll: true }); fit();
  if (again) { if (!(await make())) return; setState("count"); }
  sounds.ready(); requestAnimationFrame(() => setTimeout(() => score.ready(), 20));
  const mine = making; if (id === "boss") at = "press";
  let n = 3; const count = $("#gx-count"); const step = () => { if (mine !== making || state !== "count") return; if (!n) { count.hidden = true; setState("play"); round.start(); last = performance.now(); raf = requestAnimationFrame(loop); if (document.activeElement !== input) hold(); return; } count.hidden = false; count.textContent = n--; timer = setTimeout(step, 700); }; step();
}
function loop(t) {
  if (state !== "play") return; let left = Math.min(250, Math.max(0, t - last)); last = t;
  do { const dt = Math.min(50, left); left -= 50; ms += dt; round.frame(dt, ms, left <= 0); } while (left > 0 && state === "play");
  if (state !== "play") return;
  if (t - heard > 140) { heard = t; score.follow(GAMES[id].read(round)); light(); }
  raf = requestAnimationFrame(loop);
}
function over(o) {
  const s = round.summary(o), won = o.quit ? null : !!(s.won ?? o.won); if (won !== null) finish(won); else score.stop();
  if (ended === "own" && won !== null) sounds.play(won ? "win" : "lose");
  $("#over h2").textContent = s.title; $("#over p").textContent = (s.rows || []).map(([k, v]) => `${k}: ${v}`).join(", ") + "."; $("#over").hidden = false; setState("end"); say(s.title); fit(); if (matchMedia("(pointer: coarse)").matches) input.blur(); score.follow({ danger: 0, last: false });
  setTimeout(() => { if (state === "end") $("#again").focus({ preventScroll: true }); }, 900);
}
function hold() { if (state !== "play") return; setState("pause"); cancelAnimationFrame(raf); score.hold(true); }
function go() { if (state !== "pause") return; setState("play"); score.hold(false); input.focus({ preventScroll: true }); last = performance.now(); raf = requestAnimationFrame(loop); }

/* ---- keys ---- */
function key(raw) {
  if (state === "pause") { go(); return; } if (state !== "play" || !round) return;
  const ch = plainKey(raw); sounds.key(); score.key();
  const r = round.key(ch, ""); if (r === "ignore" || !r) return;
  if (r === "bad") { sounds.play("wrong"); round.paintLine("", true); return; }
  right++; round.paintLine("", false); if (round.afterKey) round.afterKey(""); if (r === "done") score.word();
}
input.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.isComposing) return;
  if (e.key === "Escape") { e.preventDefault(); state === "pause" ? quit() : hold(); } else if (e.key === "Backspace") { e.preventDefault(); if (state === "play" && round.backspace) round.backspace(e.altKey); } else if (e.key === "Enter") { e.preventDefault(); if (state === "pause") go(); else if (state === "play" && round.enter) round.enter(""); } else if ([...e.key].length === 1) { e.preventDefault(); if (!e.repeat) key(e.key); }
});
input.addEventListener("beforeinput", (e) => { if (!e.cancelable) return; e.preventDefault(); if (/^delete/.test(e.inputType)) { if (state === "play" && round.backspace) round.backspace(false); } else for (const c of e.data || "") key(c); });
input.addEventListener("input", () => { const v = input.value; input.value = ""; for (const c of v) key(c); });
input.addEventListener("blur", () => hold()); addEventListener("visibilitychange", () => { if (document.hidden) { hold(); quiet(); } });
arena.addEventListener("pointerdown", (e) => { if (e.target.closest("select")) return; if (["play", "count", "pause"].includes(state)) { e.preventDefault(); if (state === "pause" && !e.target.closest("button")) go(); input.focus({ preventScroll: true }); } });
function quit() { if (state === "start") return; if (state === "count") { score.stop(); make(); return; } if (state === "pause") setState("play"); api.end({ quit: true }); }

/* ---- the screen above a phone's keyboard ---- */
function fit() {
  const narrow = innerWidth < 700 || innerHeight < 480; if (!narrow || !["count", "play", "pause"].includes(state)) { arena.style.height = arena.style.top = ""; return; }
  const vv = visualViewport, tall = vv ? vv.height : innerHeight, touch = matchMedia("(pointer: coarse)").matches;
  /* Where the frame does not tell of the keyboard, room is left for one. */
  const room = touch && tall > W0 - 100 && tall > 560 && Date.now() - focused > 700 ? Math.round(tall * 0.56) : tall;
  arena.style.top = (vv ? vv.offsetTop : 0) + "px"; arena.style.height = Math.round(Math.max(230, room)) + "px"; arena.toggleAttribute("data-compact", room < 440); arena.toggleAttribute("data-short", room < 560);
}
let focused = 0; input.addEventListener("focus", () => { focused = Date.now(); setTimeout(fit, 800); }); addEventListener("resize", fit); if (window.visualViewport) { visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }

/* ---- with the score, or without ---- */
for (const b of all("[data-score]")) b.addEventListener("click", () => { const on = b.dataset.score === "on"; score.set(on); if (!on) quiet(); for (const x of all("[data-score]")) x.setAttribute("aria-pressed", String(x === b)); });
const turnOn = () => { if (!score.on) $('[data-score="on"]').click(); };

/* ---- each part, heard alone ---- */
function parts() { $("#parts").innerHTML = GAMES[id].parts.map(([n], i) => `<button type="button" data-part="${i}" aria-pressed="false">${esc(n)}</button>`).join("") + '<button type="button" id="hush">Stop</button>'; }
/* While a round is played, the parts that sound are marked. */
let lit = ""; function light() { if (innerWidth < 700) return; const l = score.state.layers, now = GAMES[id].parts.map((p) => (p[2] && l[p[2]] ? 1 : 0)).join(""); if (now === lit) return; lit = now; all("[data-part]").forEach((b, i) => b.setAttribute("aria-pressed", String(now[i] === "1"))); }
function quiet() { if (!listening) return; listening = false; lit = ""; score.stays = 8; score.stop(); for (const b of all("[data-part]")) b.setAttribute("aria-pressed", "false"); }
$("#parts").addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return; if (b.id === "hush") { quiet(); return; }
  if (["play", "pause", "count"].includes(state)) return; turnOn();
  const [, v] = GAMES[id].parts[b.dataset.part], first = !listening || ended === "part"; for (const x of all("[data-part]")) x.setAttribute("aria-pressed", String(x === b));
  if (first) { listening = true; ended = false; score.stop(); sounds = gamePlayer(GAMES[id].def.sounds, {}); sounds.key(); await score.theme(GAMES[id].theme()); if (!listening) return; score.hold(false); score.ready(); score.stays = 1; score.key(); }
  if (typeof v === "boolean") { const play = () => { if (!listening) return; score.end(v); ended = "part"; }; first ? setTimeout(play, 1800) : play(); setTimeout(() => { if (ended === "part") b.setAttribute("aria-pressed", "false"); }, first ? 6000 : 4200); return; }
  score.follow({ danger: 0, progress: 0, last: false, ...v });
});

for (const b of all("[data-game]")) b.addEventListener("click", () => { if (b.dataset.game !== id || state === "end") { score.stop(); choose(b.dataset.game); } });
$("#start").addEventListener("click", start); $("#again").addEventListener("click", start); $("#quit").addEventListener("click", () => { if (state === "pause" || state === "play" || state === "count") quit(); });
$("#speed").addEventListener("change", () => { if (["start", "end"].includes(state)) make(); });
choose(GAMES[location.hash.slice(1)] ? location.hash.slice(1) : "fire");
/* For the checks: the score and a game's key sounds, in a context given to them. */
function bench(c, theme) {
  const player = c.createGain(), lim = c.createDynamicsCompressor(), lev = c.createGain(); lim.threshold.value = -12; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.12; lev.gain.value = 0.3; player.connect(lim); lim.connect(lev); lev.connect(c.destination);
  const bus = () => ({ c, out: player }), s = createScore({ bus, compose }), was = globalThis.__score; globalThis.__score = s; let key;
  if (theme === "race") { const t = createTunes({ bus }); key = (end) => { t.key(0); if (end) t.word(0); }; } else if (theme === "fire") key = (end) => { const own = sounds; sounds = { bus }; const sc = globalThis.__score; if (!spark(end ? "scatter" : "spark", 0, sc)) render(c, player, fire.sounds[end ? "scatter" : "spark"], { soft: end ? 1 : 0.6 }); sounds = own; };
  else { const m = boutSound(c, theme, { out: player, level: 0.7, ground: false }); key = (end) => { m.key(0); if (end) m.word(5, 0); }; }
  return { score: s, key, done() { globalThis.__score = was; } };
}
window.__trial = { bench, score, get round() { return round; }, get state() { return state; }, get id() { return id; }, choose, start, key, get sounds() { return sounds; }, compose };
