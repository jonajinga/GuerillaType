/* The trial's page: a small shell with the same calls the site's own has
   (games/shell.js), so the new games and today's run in it alike. */
import catchNew from "../catch.js";
import stormNew from "../storm.js";
import ciphersNew from "../ciphers.js";
import catchOld from "../today/catch.js";
import stormOld from "../today/storm.js";
import ciphersOld from "../today/ciphers.js";
import { gamePlayer } from "../../../src/assets/js/games/sounds.js";
import { paceWeight } from "../../../src/assets/js/games/pace.js";
import { plainKey } from "../../../src/assets/js/engine/plain-keys.js";
import { createSound } from "../../../src/assets/js/games/word/sound.js";
import { loadMe } from "../../../src/assets/js/games/word/me.js";
import { BELOW } from "./notes.js";

const $ = (id) => document.getElementById(id), root = document.documentElement;
const list = JSON.parse($("words").textContent), was = window.fetch;
window.fetch = (u, o) => (/\/data\/words\//.test(String(u)) ? Promise.resolve(new Response(JSON.stringify(list))) : was(u, o));

const GAMES = [{ now: catchNew, old: catchOld, mode: "classic", pace: true, rule: "Type a word before its fruit lands." }, { now: stormNew, old: stormOld, mode: "mixed", pace: true, rule: "Type each line exactly, and keep the lamp lit." }, { now: ciphersNew, old: ciphersOld, mode: "classic", rule: "Type the hidden sentence. A letter you find shows everywhere." }];
const saved = (() => { try { return JSON.parse(localStorage.getItem("wd") || "{}"); } catch { return {}; } })();
let at = Math.max(0, GAMES.findIndex((g) => g.now.id === location.hash.slice(1))), old = false, pace = saved.pace || 40, sound = saved.sound !== false, less = matchMedia("(prefers-reduced-motion: reduce)").matches;
let state = "start", scene = null, round = null, game = null, buffer = "", bad = false, gameMs = 0, prev = 0, tally = null, out = null, leaveAt = 0, bot = null;
const store = () => { try { localStorage.setItem("wd", JSON.stringify({ pace, sound })); } catch { /* the page does without */ } };
const voice = createSound({ on: sound }); let oldSound = null;
const dark = () => (root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
const arena = $("arena"), stage = $("stage"), line = $("gx-line"), typed = $("gx-typed"), keys = $("keys"), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const HEART = '<svg viewBox="0 0 20 20"><path d="M1 7 1.1 5.8A4.6 4.6 0 0 1 5.7 2q3 0 4.3 2.7A5 5 0 0 1 14.3 2q3.5.2 4.6 3.8L19 7c0 3.5-2.5 6.8-9 11.3C3.5 13.8 1 10.5 1 7"/></svg>', shown = {};
const api = {
  stage, get line() { return line; }, get width() { return stage.clientWidth; }, get height() { return stage.clientHeight; }, get reduced() { return less; }, get gameMs() { return gameMs; }, get buffer() { return buffer; }, get scene() { return scene; }, voice, rand: null, ticketDay: "", pace: null, weight: 1,
  hud(id, v, of) { const el = $("h-" + id); if (!el || shown[id] === v) return; shown[id] = v; if (of) el.innerHTML = Array.from({ length: of }, (_, i) => `<span class="${i < v ? "" : "off"}">${HEART}</span>`).join(""); else el.textContent = v; },
  say(s) { $("live").textContent = s; }, setBuffer(s) { buffer = s; bad = false; paintLine(); }, sound: (id, how) => oldSound && oldSound.play(id, how), nextKey() {}, hint() {}, bump() {}, lost() {}, streak() {}, mark() {},
  end(o) { if (state !== "play") return; state = "ending"; queueMicrotask(() => finish(o || {})); },
};
function paintLine() { if (game && game.ownsLine) { if (round && round.paintLine) round.paintLine(buffer, bad); return; } typed.innerHTML = buffer ? `<span>${esc(buffer)}</span><span class="cur"></span>` : `<span class="cur"></span><span class="hint">${esc(game.lineHint || "")}</span>`; line.toggleAttribute("data-bad", bad); }
const press = (box, v) => box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));

/* ---- the start ---- */
function closeRound() { if (round && round.destroy) round.destroy(); round = null; if (scene) scene.remove(); scene = null; stage.textContent = ""; stage.className = "stage"; stage.removeAttribute("style"); delete stage.dataset.mode; }
function openScene() { closeRound(); game = old ? GAMES[at].old : GAMES[at].now; arena.classList.toggle("old", old); if (!old) { scene = game.open(stage, { dark: dark(), reduced: less }); scene.resize(stage.clientWidth, stage.clientHeight); } }
function start() {
  state = "start"; voice.stop(); $("over").classList.remove("high"); $("hud").hidden = line.hidden = true; arena.classList.remove("full"); document.body.style.overflow = ""; $("count").hidden = true; openScene(); const g = GAMES[at];
  $("over").innerHTML = `<div class="sheet"><h1>${g.now.name}</h1><p>${g.rule}</p><div class="seg" id="which" role="group" aria-label="Version"><button data-v="new">New</button><button data-v="old">As it is today</button></div>${g.pace ? `<div class="rowx"><span>Pace</span><span class="step"><button id="less" aria-label="Slower">−</button><output id="pace">${pace} wpm</output><button id="more" aria-label="Faster">+</button></span></div>` : ""}<button class="go" id="play">Start</button><div class="rowx"><button class="quiet" id="snd" aria-pressed="${sound}">Sound ${sound ? "on" : "off"}</button><button class="quiet" id="watch">Watch</button></div>${old ? "" : `<div class="rowx"><button class="quiet" id="see-win">See a win</button><button class="quiet" id="see-loss">${game.id === "ciphers" ? "See one read" : "See a loss"}</button></div>`}</div>`;
  press($("which"), old ? "old" : "new"); $("which").onclick = (e) => { const v = e.target.dataset.v; if (v) { old = v === "old"; start(); } };
  if (g.pace) for (const [id, d] of [["less", -5], ["more", 5]]) $(id).onclick = () => { pace = Math.max(15, Math.min(130, pace + d)); $("pace").textContent = pace + " wpm"; store(); };
  $("snd").onclick = () => { sound = !sound; voice.turn(sound); store(); $("snd").textContent = `Sound ${sound ? "on" : "off"}`; $("snd").setAttribute("aria-pressed", sound); };
  $("play").onclick = () => play(); $("watch").onclick = () => play({ watch: true });
  if (!old) for (const [id, won] of [["see-win", true], ["see-loss", false]]) $(id).onclick = () => preview(won);
  notes();
}
function preview(won) { $("over").textContent = ""; voice.start(game.ground); scene.reset(); game.sample(scene, won, voice); game.ending(scene, voice, { won, caught: 40 }); state = "seen"; leaveAt = performance.now() + 6500; }

/* ---- the round ---- */
async function play({ watch = false } = {}) {
  if (state === "count") return; state = "count"; $("over").textContent = ""; arena.classList.add("full"); document.body.style.overflow = "hidden"; fit();
  buffer = ""; bad = false; gameMs = 0; for (const k in shown) delete shown[k]; tally = { right: 0, wrong: 0 };
  if (old || !scene) openScene(); else scene.reset();
  const mode = GAMES[at].mode, hud = typeof game.hud === "function" ? game.hud(mode) : game.hud; $("stats").innerHTML = hud.map((h) => `<div><dt>${h.label}</dt><dd id="h-${h.id}" class="${h.hearts ? "hearts" : ""}"></dd></div>`).join(""); $("hud").hidden = line.hidden = false;
  api.pace = GAMES[at].pace ? pace : null; api.weight = api.pace ? paceWeight(pace) : 1; oldSound = old ? gamePlayer(game.sounds, { gameSounds: sound }) : null; if (oldSound) oldSound.key();
  if (!watch) keys.focus({ preventScroll: true }); fit(); if (!old) voice.start(game.ground);
  round = await game.create(api, mode); if (scene) scene.resize(stage.clientWidth, stage.clientHeight); if (round.resize) round.resize(stage.clientWidth, stage.clientHeight); paintLine();
  for (const n of [3, 2, 1]) { if (state !== "count") return; $("count").hidden = false; $("count").textContent = n; if (!old && game.tick) game.tick(voice, n); else api.sound("countdown"); await new Promise((r) => setTimeout(r, 600)); }
  $("count").hidden = true; if (state !== "count") return; state = "play"; round.start(); prev = performance.now(); bot = watch ? { next: 700 } : null;
}
function key(ch) {
  if (state !== "play") return; if (scene) scene.st.key(); const res = round.key(ch, buffer); if (res === "ignore" || !res) return;
  if (res === "bad") { tally.wrong++; bad = true; if (round.wrongSound) round.wrongSound(); else api.sound("wrong"); paintLine(); return; }
  tally.right++; bad = false; if (res === "done") buffer = ""; else buffer += ch; paintLine(); if (round.afterKey) round.afterKey(buffer);
}
function back() { if (state !== "play" || !buffer) return; buffer = buffer.slice(0, -1); bad = false; paintLine(); if (round.onBuffer) round.onBuffer(buffer); }
function finish(o) { out = { ...round.summary(o), ...o }; if (!old && game.ending) { game.ending(scene, voice, { won: !!out.won, ...out }); leaveAt = performance.now() + (less ? 900 : 3400); state = "ending"; } else endCard(); }
function endCard() {
  state = "end"; const secs = gameMs / 1000, wpm = tally ? (tally.right / 5 / (secs / 60 || 1)).toFixed(0) : 0, acc = tally ? Math.round((100 * tally.right) / Math.max(1, tally.right + tally.wrong)) : 0; keys.blur(); $("hud").hidden = line.hidden = true; fit();
  $("over").classList.toggle("high", game.id === "catch" && !old); $("over").innerHTML = `<div class="sheet"><h2>${esc(out.title || (out.won ? "Won" : "Round over"))}</h2><p><span class="big">${out.score.toLocaleString()}</span> points</p><dl>${[["Speed", wpm + " wpm"], ["Accuracy", acc + "%"], ...out.rows].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl><button class="go" id="again">Play again</button><div class="rowx"><button class="quiet" id="swap">${old ? "Play the new one" : "Play today's"}</button><button class="quiet" id="shut">Close</button></div></div>`;
  $("again").onclick = () => { if (!old) scene.reset(); play(); }; $("shut").onclick = start; $("swap").onclick = () => { old = !old; openScene(); play(); };
}
function pause() { if (state !== "play") return; $("over").classList.remove("high"); state = "paused"; voice.stop(0.2); $("over").innerHTML = `<div class="sheet"><h2>Paused</h2><button class="go" id="on">Resume</button><button class="quiet" id="shut">End round</button></div>`; $("on").onclick = () => { $("over").textContent = ""; if (!old) voice.start(game.ground); state = "play"; prev = performance.now(); keys.focus({ preventScroll: true }); }; $("shut").onclick = start; $("on").focus(); }
$("pause").onclick = pause;

/* Frames: the round's time runs only while it is played. */
let lastFrame = performance.now(); window.__frames = [];
function frame(now) {
  const dt = Math.min(50, now - lastFrame); lastFrame = now;
  if (state === "play") { const real = Math.min(250, now - prev); prev = now; for (let left = real; left > 0.01 && state === "play"; left -= 50) { const d = Math.min(50, left); gameMs += d; round.frame(d); } if (bot && gameMs > bot.next && state === "play") { const c = round.auto ? round.auto() : null; if (c) key(c); bot.next = gameMs + (60000 / (Math.max(pace, 30) * 1.5 * 5)) * (0.7 + Math.random() * 0.6); } }
  else if (scene && state !== "paused") { scene.frame(dt / 1000); if ((state === "ending" || state === "seen") && now > leaveAt) { if (state === "seen") start(); else endCard(); } }
  requestAnimationFrame(frame);
}
/* Keys: a computer's come as key presses, a phone's as input. */
keys.addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey && !e.getModifierState("AltGraph")) return; if (e.key === "Escape") { pause(); return; } if (e.key === "Backspace") { e.preventDefault(); back(); } else if (e.key === "Enter") { e.preventDefault(); if (state === "play") { if (round.enter && round.enter(buffer) === "handled") return; buffer = ""; paintLine(); if (round.onBuffer) round.onBuffer(""); } } else if ([...e.key].length === 1) { e.preventDefault(); key(plainKey(e.key)); } });
keys.addEventListener("input", (e) => { if (e.inputType === "deleteContentBackward") back(); else for (const c of e.data || "") key(plainKey(c)); keys.value = "\u200b"; });
stage.addEventListener("pointerdown", () => { if (state === "play") setTimeout(() => keys.focus({ preventScroll: true })); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
function fit() { const v = window.visualViewport; arena.style.setProperty("--vh", (v ? v.height : innerHeight) + "px"); if (arena.classList.contains("full")) window.scrollTo(0, 0); }
if (window.visualViewport) visualViewport.addEventListener("resize", fit);
new ResizeObserver(() => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; if (scene) scene.resize(w, h); if (round && round.resize && state !== "start") round.resize(w, h); }).observe(stage);

$("games").innerHTML = GAMES.map((g, i) => `<button data-v="${i}">${g.now.name}</button>`).join("");
const go = (i) => { at = i; old = false; press($("games"), String(i)); start(); };
$("games").onclick = (e) => { if (e.target.dataset.v) { go(+e.target.dataset.v); history.replaceState(null, "", "#" + game.id); } };
$("hour").onclick = (e) => { if (e.target.dataset.v) { root.dataset.theme = e.target.dataset.v; press($("hour"), e.target.dataset.v); start(); } }; press($("hour"), dark() ? "dark" : "light");
$("motion").onclick = (e) => { if (e.target.dataset.v !== undefined) { less = e.target.dataset.v === "less"; press($("motion"), less ? "less" : ""); start(); } }; press($("motion"), less ? "less" : "");
function notes() { $("below").innerHTML = BELOW[GAMES[at].now.id]; }
window.__trial = { api, key, get state() { return state; }, get round() { return round; }, get scene() { return scene; }, play, preview, set pace(v) { pace = v; }, set old(v) { old = v; start(); }, skip(ms) { gameMs += ms; } };
/* On the site it is the player's own; here, the plain mark in a red bandana. */
loadMe({ band: "red" }).then(() => { go(at); requestAnimationFrame(frame); });
