/* The trial page's own shell: enough of the site's (games/shell.js) to play a
   round of the new games and of today's in the same arena, by the same keys. */
import EN from "../../../src/data/words/en-1k.json";
/* The word lists are asked for by address; the page carries the one it needs. */
const ask = window.fetch ? window.fetch.bind(window) : null;
window.fetch = (u, o) => (String(u).startsWith("/data/words/") ? Promise.resolve(new Response(JSON.stringify(EN), { headers: { "content-type": "application/json" } })) : ask ? ask(u, o) : Promise.reject(new Error("no network")));
import guard from "./guard.js";
import stars from "./stars.js";
import oldGuard from "../../../src/assets/js/games/skyline.js";
import oldStars from "../../../src/assets/js/games/stars.js";
import { gamePlayer } from "../../../src/assets/js/games/sounds.js";
import { createSkySound } from "./sound.js";
import { SECTIONS, FOOT } from "./words.js";

const $ = (s, r = document) => r.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, font = getComputedStyle(document.documentElement).getPropertyValue("--font-typing").trim();
const GAMES = { guard: { now: guard, old: oldGuard, set: "city", place: "dusk", mode: "classic" }, stars: { now: stars, old: oldStars, set: "space", place: "rings", ship: "dart", mode: "classic" } };
let soundOn = true, run = null;

$("#games").innerHTML = SECTIONS.map((s) => `<section data-game="${s.id}"><div class="hero"><div class="hero__top"><div class="wrap"><h2>${s.name}</h2><p>${s.rule}</p></div></div><div class="hero__pic" data-hero></div><div class="hero__over"><div class="wrap"><button class="go" data-play="now">Play</button></div></div></div>
<div class="wrap"><div class="row"><div class="seg" role="group" aria-label="Mode">${["classic", "sprint"].map((m, i) => `<button data-mode="${m}" aria-pressed="${!i}">${["Classic", "Sprint"][i]}</button>`).join("")}</div>${s.choices.map((c) => `<div class="seg" role="group" aria-label="${c.name}">${c.list.map(([id, n], i) => `<button data-${c.key}="${id}" aria-pressed="${!i}">${n}</button>`).join("")}</div>`).join("")}</div>
<div class="two"><div class="today"><div class="shot" data-shot></div><div class="row" style="padding:0;justify-content:space-between"><h3 style="margin:0">Today’s game</h3><button data-play="old">Play today’s</button></div></div><div><h3>What I found weakest</h3><ol>${s.weak.map((l) => `<li>${l}</li>`).join("")}</ol><h3 style="margin-top:20px">What to look for</h3><ul>${s.look.map((l) => `<li>${l}</li>`).join("")}</ul></div></div></div></section>`).join("");
$("#foot").innerHTML = FOOT;

/* ---- the picture behind each start ---- */
const heroes = [];
async function hero(el, game, opts, demo) {
  const api = apiFor(el, () => ({}), { quiet: true, ...opts }), round = await game.create(api, "classic"); let at = 0, seen = false, size = "";
  const fit = () => { const k = `${el.clientWidth}x${el.clientHeight}`; if (k !== size && el.clientWidth) { size = k; api.width = el.clientWidth; api.height = el.clientHeight; round.resize(api.width, api.height); if (round.start && !at) { round.start(); at = 1; } } };
  fit(); new ResizeObserver(fit).observe(el); new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(el);
  const h = { round, api, tick(dt) { if (!seen || run) return; api.gameMs += dt; demo(round, api, dt); round.frame(dt); } }; heroes.push(h); return h;
}
/* It plays itself, unhurried, so a visitor sees what a round looks like. */
function selfPlay() { let buf = "", wait = 1600; return (round, api, dt) => { wait -= dt; if (wait > 0) return; const v = round.view ? round.view() : round.snapshot(), list = v.words || v.rocks || []; let ch = null; if (buf && v.target) ch = [...v.target][buf.length]; else { buf = ""; const w = list.slice().sort((a, b) => b.p - a.p)[0]; if (w && w.p > 0.3) ch = [...w.text][0]; } if (!ch) { wait = 250; return; } const r = round.key(ch, buf); buf = r === "ok" ? buf + ch : ""; wait = r === "done" ? 700 : 150 + Math.random() * 90; }; }

const apiFor = (stage, sums, o = {}) => ({ stage, width: stage.clientWidth, height: stage.clientHeight, reduced, gameMs: 0, font, rand: null, hud() {}, say() {}, streak() {}, setBuffer() {}, nextKey() {}, lost() {}, end() {}, sound: o.quiet ? quiet() : null, ...o });
const quiet = () => Object.assign(() => {}, Object.fromEntries(["key", "wrong", "fire", "burst", "cheer", "lost", "thud", "rebuilt", "wave", "warn", "end", "streak", "ground", "quiet", "hit", "shield", "split"].map((k) => [k, () => {}])));

/* ---- a round ---- */
const arena = $("#arena"), stage = $("#stage"), line = $("#line"), field = $("#type"), hudEl = $("#hud");
function fitArena() { const v = window.visualViewport; if (!v || !run) return; arena.style.top = v.offsetTop + "px"; arena.style.left = v.offsetLeft + "px"; arena.style.width = v.width + "px"; arena.style.height = v.height + "px"; }
if (window.visualViewport) { visualViewport.addEventListener("resize", fitArena); visualViewport.addEventListener("scroll", fitArena); }
new ResizeObserver(() => { if (run && run.round && stage.clientWidth) { run.api.width = stage.clientWidth; run.api.height = stage.clientHeight; run.round.resize(stage.clientWidth, stage.clientHeight); } }).observe(stage);
function paintLine() { const b = run ? run.buf : ""; line.classList.toggle("bad", !!(run && run.bad)); line.innerHTML = b ? `${esc(b)}<b></b>` : `<b></b><i>${esc(run ? run.game.lineHint : "")}</i>`; }

async function play(id, which) {
  const g = GAMES[id], game = g[which]; stop(); arena.classList.add("is-up"); document.body.classList.add("is-playing"); stage.innerHTML = ""; field.value = ""; field.focus({ preventScroll: true });
  const me = run = { id, which, game, buf: "", bad: false, right: 0, wrong: 0, over: false, state: "play" }; fitArena();
  const player = which === "old" ? gamePlayer(game.sounds || {}, { gameSounds: soundOn }) : null, voice = which === "now" ? createSkySound(g.set, { on: soundOn }) : null; me.voice = voice; me.player = player;
  const sound = voice || ((name, how) => player.play(name, how));
  hudEl.innerHTML = game.hud(g.mode).map((h) => `<div><dt>${h.label}</dt><dd data-hud="${h.id}">0</dd></div>`).join("");
  const api = apiFor(stage, null, { sound, place: g.place, ship: g.ship, hud(k, v, of) { const e = hudEl.querySelector(`[data-hud="${k}"]`); if (e) { const s = of ? `${v} of ${of}` : String(v); if (e.textContent !== s) e.textContent = s; } }, say(s) { $("#say").textContent = s; }, setBuffer(b) { me.buf = b; me.bad = false; paintLine(); }, end(out) { finish(me, out); } }); me.api = api;
  const round = await game.create(api, g.mode); if (run !== me) { round.destroy(); return; } me.round = round; api.width = stage.clientWidth; api.height = stage.clientHeight; round.resize(api.width, api.height); round.start(); if (voice) voice.ground(); paintLine(); me.t0 = performance.now(); field.focus({ preventScroll: true });
}
function key(ch) {
  const me = run; if (!me || !me.round || me.over) return; if (me.player) me.player.key(); const r = me.round.key(ch, me.buf); if (r === "ignore" || !r) return;
  if (r === "bad") { me.wrong++; me.bad = true; if (me.player) me.player.play("wrong"); paintLine(); return; }
  me.right++; me.bad = false; me.buf = r === "done" ? "" : me.buf + ch; paintLine(); if (me.round.afterKey) me.round.afterKey(me.buf);
}
function finish(me, out) {
  if (me.over) return; me.over = true; line.innerHTML = ""; const s = me.round.summary(out), mins = me.api.gameMs / 60000, card = () => { if (run !== me) return; const el = document.createElement("div"); el.className = "card"; el.innerHTML = `<h3>${esc(s.title || out.title)}</h3><div class="big">${s.score.toLocaleString()}</div><dl>${[...s.rows, ["Speed", `${mins > 0.05 ? Math.round(me.right / 5 / mins) : 0} wpm`], ["Accuracy", `${me.right + me.wrong ? Math.round((me.right / (me.right + me.wrong)) * 100) : 100}%`]].map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl><div class="acts"><button class="go" data-again>Play again</button><button data-close>Close</button></div>`; stage.append(el); $("[data-again]", el).onclick = () => play(me.id, me.which); $("[data-close]", el).onclick = close; field.blur(); };
  setTimeout(card, out.wait || 300); if (me.player) me.player.play(s.lost ? "lose" : "win");
}
function stop() { if (!run) return; const me = run; run = null; if (me.voice) me.voice.quiet(); if (me.round) me.round.destroy(); }
function close() { stop(); arena.classList.remove("is-up"); document.body.classList.remove("is-playing"); arena.removeAttribute("style"); stage.innerHTML = ""; }
field.addEventListener("input", () => { const v = field.value; field.value = ""; for (const c of v) key(c.toLowerCase()); });
document.addEventListener("keydown", (e) => { if (!run) return; if (e.key === "Escape") { e.preventDefault(); close(); return; } if (e.key === "Backspace" && run.round && !run.over) { e.preventDefault(); if (run.buf) { run.buf = run.buf.slice(0, -1); run.bad = false; paintLine(); if (run.round.onBuffer) run.round.onBuffer(run.buf); } return; } if (!run.over && document.activeElement !== field && e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.preventDefault(); field.focus({ preventScroll: true }); key(e.key.toLowerCase()); } });
stage.addEventListener("pointerdown", (e) => { if (run && !run.over) { e.preventDefault(); field.focus({ preventScroll: true }); } });
$("#quit").onclick = () => { if (run && run.over) close(); else if (run && run.round && run.round.test) run.round.test.end(); else close(); };
$("#snd").onclick = () => { soundOn = !soundOn; $("#snd").textContent = soundOn ? "Sound on" : "Sound off"; $("#snd").setAttribute("aria-pressed", soundOn); if (run) { if (run.voice) { run.voice.set(soundOn); if (soundOn) run.voice.ground(); } if (run.player) run.player.set({ gameSounds: soundOn }); field.focus({ preventScroll: true }); } };

document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return; const sec = b.closest("[data-game]"); if (!sec) return; const g = GAMES[sec.dataset.game];
  if (b.dataset.play) { play(sec.dataset.game, b.dataset.play); return; }
  for (const k of ["mode", "place", "ship"]) if (b.dataset[k]) { g[k] = b.dataset[k]; for (const o of b.parentNode.children) o.setAttribute("aria-pressed", o === b); const h = g.hero; if (h && k !== "mode") h.round.place(b.dataset[k], k); }
});
let last = performance.now(), idle = 0;
function loop(now) {
  const dt = Math.min(50, now - last); last = now;
  if (run && run.round) { if (!run.over) run.api.gameMs += dt; if (!run.over || run.which === "now") run.round.frame(dt, now, true); } else if (!reduced && (idle = 1 - idle)) for (const h of heroes) h.tick(Math.min(50, dt * 2));
  requestAnimationFrame(loop);
}
(async () => { for (const s of document.querySelectorAll("[data-game]")) { const id = s.dataset.game, g = GAMES[id]; g.hero = await hero($("[data-hero]", s), g.now, { place: g.place, ship: g.ship }, selfPlay()); s.querySelector("[data-hero]").prepend(s.querySelector("[data-hero] canvas")); await hero($("[data-shot]", s), g.old, {}, selfPlay()); } requestAnimationFrame(loop); window.__ready = true; })();
window.__sky = { apiFor, createSkySound, gamePlayer, quiet, get run() { return run; }, heroes, GAMES, play, key, close };
