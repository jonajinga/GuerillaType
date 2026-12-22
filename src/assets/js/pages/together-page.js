/* Play together (/games/together/): Boss raid (plans/games.md, section 7).

   The page holds what the game shell holds for a game played alone, as
   far as a shared round allows: there is no pause, since the others play
   on, and a round is never restarted. The boss, the words and the keys
   are games/boss.js; the seat, and what goes to the room and comes back,
   is together/raid-seat.js.

   A room is anything with seed, order, start, now(), begin(fn), send(m)
   and leave(). Beside seats the game plays it is in this browser
   (together/local-room.js), and nothing is sent. */
import game from "../games/boss.js";
import { gamePlayer } from "../games/sounds.js";
import { HEARTS } from "../games/boss-rules.js";
import { PACE, clampPace, paceOf, paceWeight } from "../games/pace.js";
import { localRoom } from "../together/local-room.js";
import { raidSeat } from "../together/raid-seat.js";
import { attachInput } from "../engine/input-capture.js";
import { plainKey, baseLetter } from "../engine/plain-keys.js";
import { mountVirtualKeyboard, unmountVirtualKeyboard, highlightNextKey } from "../engine/virtual-keyboard.js";
import { setSoundPrefs, soundPrefsOf, playKey, playMistake } from "../engine/sounds.js";
import { activeClock } from "../engine/active-time.js";
import { FLAG_WPM } from "../engine/limits.js";
import { reportService, reportTime } from "../service-report.js";
import { getActive, updateActive } from "../profiles.js";
import { reducedMotion } from "../util/motion.js";
import { setRunning } from "../util/run-state.js";
import { icon } from "../util/icons.js";
import { ruleText, speedUnit } from "../util/speed-unit.js";

const $ = (id) => document.getElementById(id);
const root = $("tg");
/* A seat's mark: a shape for each, so that color is never alone. */
const MARKS = ['<circle cx="12" cy="12" r="8"/>', '<rect x="4.5" y="4.500" width="15" height="15"/>', '<path d="M12 3l9.500 17h-19z"/>', '<path d="M12 2.500l9.500 9.500-9.500 9.500L2.500 12z"/>'];
const mark = (n) => `<svg class="tg-mark tg-mark--${n}" viewBox="0 0 24 24" aria-hidden="true">${MARKS[n % 4]}</svg>`;
const KEY = "raid";
const rate = () => Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));
const reduced = reducedMotion();
root.toggleAttribute("data-reduced", reduced);

/* ---- the start ---- */
const prefs = (getActive() || {}).preferences || {};
setSoundPrefs(soundPrefsOf(prefs));
const kept = () => (((getActive() || {}).gameStats || {}).byMode || {})[KEY] || {};
let seats = 2;
let pace = paceOf(getActive(), KEY);
const nameOf = (n) => (n === 0 ? "You" : `Seat\u00a0${n + 1}`);
function paintStart() {
  document.querySelectorAll("[data-tg-seats]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.tgSeats) === seats)));
  const text = ruleText(pace, speedUnit());
  $("tg-pace-in").value = String(pace);
  $("tg-pace-in").setAttribute("aria-valuetext", text);
  $("tg-pace").textContent = text;
  document.querySelectorAll("[data-tg-pace-step]").forEach((b) => b.toggleAttribute("data-end", Number(b.dataset.tgPaceStep) < 0 ? pace <= PACE.min : pace >= PACE.max));
  $("tg-seats").innerHTML = Array.from({ length: seats }, (_, n) => `<li class="tg-seat">${mark(n)}<span class="tg-seat__name">${nameOf(n)}</span><span class="tg-seat__note">${n ? "Played by the game" : "Ready"}</span></li>`).join("");
}
document.querySelectorAll("[data-tg-seats]").forEach((b) => b.addEventListener("click", () => { seats = Number(b.dataset.tgSeats); paintStart(); }));
/* Kept as every game's pace is (preferences.gamePace, by the key). */
function setPace(n) {
  pace = clampPace(n);
  updateActive((p) => { p.preferences = { ...(p.preferences || {}), gamePace: { ...((p.preferences || {}).gamePace || {}), [KEY]: pace } }; return p; });
  paintStart();
}
$("tg-pace-in").addEventListener("input", () => setPace($("tg-pace-in").value));
document.querySelectorAll("[data-tg-pace-step]").forEach((b) => b.addEventListener("click", () => setPace(pace + Number(b.dataset.tgPaceStep) * PACE.step)));
paintStart();

/* ---- sound ---- */
const player = gamePlayer(game.sounds || {}, prefs);
function paintSound() {
  $("tg-sound").setAttribute("aria-pressed", String(player.on));
  $("tg-sound-icon").innerHTML = icon(player.on ? "volume-2" : "volume-x");
}
$("tg-sound").addEventListener("click", () => {
  const on = !player.on;
  updateActive((p) => { p.preferences = { ...(p.preferences || {}), gameSounds: on, ...(on ? { soundMuted: false } : {}) }; return p; });
  player.set((getActive() || {}).preferences || {});
  paintSound();
});
paintSound();

/* ---- the live region: every line is said, in turn ---- */
let lines = [], timer = 0;
function say(text) {
  lines.push(text);
  if (timer) return;
  $("tg-live").textContent = "";
  timer = setTimeout(() => { $("tg-live").textContent = lines.join(" "); lines = []; timer = setTimeout(() => { timer = 0; if (lines.length) say(lines.shift()); }, 180); }, 30);
}

/* ---- the round ---- */
let state = "start", round = null, room = null, seat = null, raf = 0, lastTs = 0, clock = null, right = 0, wrong = 0, ms = 0, W = 0, H = 0, vkbd = false, final = null;
const costs = [];
const stage = $("gx-stage");
const hudWas = {};
function hud(id, value, max) {
  const key = `${value}/${max}`;
  if (hudWas[id] === key) return;
  hudWas[id] = key;
  const v = $("tg-stats").querySelector(`[data-hud="${id}"] dd`);
  if (!v) return;
  if (max == null) v.textContent = String(value);
  else v.innerHTML = Array.from({ length: max }, (_, i) => `<span class="gx-heart${i < value ? " is-full" : ""}">${icon("heart")}</span>`).join("") + `<span class="visually-hidden">${value} of ${max}</span>`;
}
const api = {
  stage, reduced, hud, say, rand: null, lost() {},
  get weight() { return paceWeight(pace); },
  get pace() { return pace; }, get width() { return W; }, get height() { return H; }, get gameMs() { return ms; },
  sound: (name, opts) => player.play(name, opts),
  nextKey(ch) { if (vkbd) highlightNextKey(ch == null ? null : /^[a-z]$/.test(baseLetter(ch)) ? baseLetter(ch) : ch); },
  streak() {},
  end(out) { finish(out); },
};

/* The party: a mark, a name, hearts, and what is so about each seat. */
let partyWas = "";
function paintParty(st) {
  const list = st ? st.seats : Array.from({ length: seats }, (_, i) => [HEARTS, i ? 1 : 0, 0, 0, 0]);
  const key = list.map((x) => `${x[0]}${x[1]}`).join() + (st ? st.rallies : "");
  if (key === partyWas) return;
  partyWas = key;
  $("tg-party").innerHTML = list.map((x, n) => `<li class="tg-who${x[0] <= 0 ? " is-down" : ""}">${mark(n)}<span class="tg-who__name">${nameOf(n)}</span><span class="tg-who__state">${x[0] <= 0 ? "Down" : Array.from({ length: x[0] }, () => icon("heart")).join("") + `<span class="visually-hidden">${x[0]} hearts</span>`}</span></li>`).join("");
  hud("rally", st ? st.rallies : seats);
}
function hear(st) {
  seat.hear(st, round && round.battle, round);
  paintParty(st);
  final = st;
}

function layout() {
  if ($("tg-arena").hidden) return;
  const vv = window.visualViewport, vh = vv ? vv.height : innerHeight, top0 = vv ? vv.offsetTop : 0;
  const vk = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--vkbd-h")) || 0;
  const cover = innerWidth < 640 || vh - vk < 600, header = document.querySelector(".site-header");
  const top = !cover && header ? Math.max(top0, header.getBoundingClientRect().bottom) : top0;
  const h = Math.max(120, Math.round(top0 + vh - vk - top)), a = $("tg-arena");
  a.style.top = `${Math.round(top)}px`; a.style.height = `${h}px`;
  a.toggleAttribute("data-cover", cover); a.toggleAttribute("data-compact", h < 440); a.toggleAttribute("data-tiny", h < 250);
  const r = stage.getBoundingClientRect();
  if (Math.round(r.width) !== W || Math.round(r.height) !== H) { W = Math.round(r.width); H = Math.round(r.height); if (round) round.resize(); }
}
for (const [t, e] of [[window, "resize"], [window.visualViewport, "resize"], [window.visualViewport, "scroll"]]) if (t) t.addEventListener(e, layout);
document.addEventListener("touchmove", (e) => { if (!$("tg-arena").hidden && !(e.target.closest && e.target.closest(".vkbd"))) e.preventDefault(); }, { passive: false });

async function begin() {
  if (state === "loading" || state === "play") return;
  state = "loading"; root.dataset.state = "play";
  $("tg-start").hidden = true; $("tg-end").hidden = true; $("tg-arena").hidden = false; $("tg-ask").hidden = true;
  document.documentElement.classList.add("gx-lock");
  try { $("tg-input").focus({ preventScroll: true }); } catch { /* no focus */ }
  if (prefs.mobileKeyboard === true) {
    mountVirtualKeyboard({ input: $("tg-input"), layout: ((getActive() || {}).settings || {}).layout || "qwerty", needed: game.needed, lights: "next", onClose: () => { vkbd = false; layout(); } });
    vkbd = true;
  }
  Object.keys(hudWas).forEach((k) => delete hudWas[k]);
  partyWas = "";
  $("tg-stats").innerHTML = [["hearts", "Hearts"], ["boss", "Boss"], ["combo", "Combo"], ["rally", "Rallies"]].map(([id, l]) => `<div class="gx-stat" data-hud="${id}"><dt class="gx-stat__label">${l}</dt><dd class="gx-stat__value"></dd></div>`).join("");
  paintParty(null);
  layout();
  right = wrong = ms = 0; clock = activeClock(); final = null; costs.length = 0;
  const wins = Number(kept().wins) || 0;
  room = localRoom({ pace, seats, shuffled: wins > 0 });
  seat = raidSeat({
    n: room.n, seed: room.seed, order: room.order, now: room.now, send: room.send, names: Array.from({ length: seats }, (_, i) => nameOf(i)),
    tell(what, who) {
      if (what === "down") say("You are down. Wait for someone to bring you back.");
      if (what === "back") say("You are back, with one heart.");
      if (what === "fallen") say(`${who} is down. Type rally to bring them back.`);
      if (what === "rallied") say(`You brought back ${who}.`);
    },
  });
  round = await game.create(api, "battle", seat);
  round.resize();
  setRunning(true);
  state = "play";
  say("Boss raid. Type words to hit the boss. When it winds up, finish your word or type the guard word.");
  round.start();
  room.begin(hear);
  lastTs = performance.now();
  raf = requestAnimationFrame(loop);
}
function loop(ts) {
  if (state !== "play") return;
  /* A tab that was hidden catches up in small steps: the others played on. */
  let dt = Math.max(0, ts - lastTs) * rate();
  lastTs = ts;
  const t0 = performance.now();
  for (let n = 0; dt > 0 && n < 400; n++) { const d = Math.min(50, dt); dt -= d; ms += d; round.frame(d); if (state !== "play") return; }
  const left = room.start - room.now(), n = Math.ceil(left / 1000);
  $("tg-count").hidden = !(n > 0 && n <= 3);
  if (!$("tg-count").hidden && $("tg-count").textContent !== String(n)) { $("tg-count").textContent = String(n); player.play("countdown"); }
  if (costs.length > 900) costs.shift();
  costs.push(performance.now() - t0);
  raf = requestAnimationFrame(loop);
}

/* ---- keys ---- */
function onChar(raw) {
  if (state !== "play") return;
  for (const c of raw === "—" ? ["-", "-"] : [raw]) {
    clock.key(ms); player.key();
    const got = round.key(plainKey(c));
    if (got === "bad") { wrong++; player.play("wrong") || playMistake(); round.paintLine("", true); }
    else if (got === "ok" || got === "done") { right++; playKey(); round.paintLine("", false); round.afterKey(); }
    if (state !== "play") return;
  }
}
attachInput($("tg-input"), $("tg-arena"), {
  onChar,
  onBackspace: (word) => { if (state === "play") round.backspace(word); },
  onEnter: () => { if (state === "play") round.enter(); },
  onEscape: () => ask(true),
  quickRestart: () => "off",
});
function ask(on) {
  if (state !== "play") return;
  $("tg-ask").hidden = !on;
  if (on) $("tg-stay").focus(); else $("tg-input").focus({ preventScroll: true });
}
$("tg-leave").addEventListener("click", () => ask(true));
$("tg-stay").addEventListener("click", () => ask(false));
$("tg-ask").addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); ask(false); } });
$("tg-quit").addEventListener("click", () => finish({ quit: true }));

/* ---- the end ---- */
const CARD_QUIET_MS = 600;
let endedAt = 0;
function finish({ won = false, quit = false }) {
  if (state !== "play") return;
  state = "ending";
  cancelAnimationFrame(raf);
  room.leave();
  const s = round.battle.s, st = final;
  round.destroy();
  if (vkbd) { unmountVirtualKeyboard(); vkbd = false; }
  setRunning(false);
  document.documentElement.classList.remove("gx-lock");
  $("tg-arena").hidden = true; $("tg-end").hidden = false;
  if (!quit) player.play(won ? "win" : "lose");
  const keys = right + wrong, acc = keys ? (right / keys) * 100 : 0, wpm = ms ? right / 5 / (ms / 60000) : 0;
  const save = ((getActive() || {}).preferences || {}).saveResults !== false && right >= 10;
  if (save) {
    reportService({ activeMs: clock.ms, acc, keys, suspect: wpm > FLAG_WPM, even: clock.even, run: true });
    reportTime(clock.ms, { suspect: wpm > FLAG_WPM, even: clock.even });
    updateActive((p) => {
      p.gameStats = p.gameStats || { rounds: 0, totalCaught: 0 };
      const by = (p.gameStats.byMode = p.gameStats.byMode || {}), m = by[KEY] || { highScore: 0, rounds: 0 };
      m.rounds = (m.rounds || 0) + 1; m.lastPlayedAt = new Date().toISOString();
      m.bestCount = Math.max(m.bestCount || 0, s.beaten);
      if (won) { m.wins = (m.wins || 0) + 1; m.topPace = Math.max(m.topPace || 0, pace); }
      by[KEY] = m;
      p.gameStats.rounds = (p.gameStats.rounds || 0) + 1;
      return p;
    });
  }
  const title = quit ? "You left the raid" : won ? "The raid is won" : "The party is down";
  $("tg-end-title").textContent = title;
  $("tg-end-big").textContent = `${s.beaten} of 5 bosses`;
  /* What differed, seat by seat. */
  const all = st ? st.seats.reduce((a, x) => a + x[6], 0) || 1 : 1;
  $("tg-end-card").innerHTML = st ? `<table class="gx-end__table"><caption>The party</caption><thead><tr><th scope="col">Seat</th><th scope="col" class="gx-end__num">Damage</th><th scope="col" class="gx-end__num">Counters</th><th scope="col" class="gx-end__num">Guards</th><th scope="col" class="gx-end__num">Rallies</th></tr></thead><tbody>${st.seats.map((x, n) => `<tr><th scope="row">${nameOf(n)}${n ? '<span class="tg-played">Played by the game</span>' : ""}</th><td class="gx-end__num">${Math.round((100 * x[6]) / all)}%</td><td class="gx-end__num">${x[2]}</td><td class="gx-end__num">${x[3]}</td><td class="gx-end__num">${x[4]}</td></tr>`).join("")}</tbody></table>` : "";
  root.dataset.state = "end";
  state = "end"; endedAt = performance.now();
  $("tg-input").blur();
  $("tg-again").focus({ preventScroll: true });
  $("tg-end").scrollIntoView({ block: "start", behavior: "instant" });
  $("tg-live").textContent = "";
  round = null;
}
/* A key still being typed as the raid ends presses nothing. */
for (const type of ["keydown", "keyup"]) window.addEventListener(type, (e) => {
  if (state === "end" && performance.now() - endedAt < CARD_QUIET_MS && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); if (type === "keydown") endedAt = Math.max(endedAt, performance.now() - 200); }
}, true);
$("tg-go").addEventListener("click", begin);
$("tg-again").addEventListener("click", begin);
$("tg-change").addEventListener("click", () => { $("tg-end").hidden = true; $("tg-start").hidden = false; root.dataset.state = state = "start"; paintStart(); $("tg-go").focus({ preventScroll: true }); });

/* A read-only look at the round, for the gates. */
window.__ttRaid = {
  get state() { return state; },
  snapshot() { return { state, ms, right, wrong, seats, room: final, ...(round && round.snapshot ? round.snapshot() : {}), rally: seat && state === "play" ? seat.rally() : null }; },
  frameCosts: () => costs.slice(),
};
