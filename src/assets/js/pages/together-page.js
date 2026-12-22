/* Play together (/games/together/): Boss raid and Tug of War (plans/
   games.md, section 7). ?game=tug opens the second.

   The page holds what the game shell holds for a game played alone, as
   far as a shared round allows: there is no pause, since the others play
   on, and a round is never restarted. Each game is one entry (together/
   raid.js, tug.js): its choices, its row of numbers, start(), which gives
   a room and a round, and what its end card says.

   A room is anything with seed, start, now(), begin(fn), send(m) and
   leave(). Beside seats the game plays it is in this browser
   (together/local-room.js), and nothing is sent. */
import raid from "../together/raid.js";
import tug from "../together/tug.js";
import { gamePlayer } from "../games/sounds.js";
import { PACE, clampPace, paceOf, paceWeight } from "../games/pace.js";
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
const GAMES = [raid, tug];
let game = GAMES.find((g) => g.id === new URLSearchParams(location.search).get("game")) || raid;
const rate = () => Math.max(1, Math.min(20, Number(window.__ttGameRate) || 1));
const reduced = reducedMotion();
root.toggleAttribute("data-reduced", reduced);

/* ---- the start ---- */
const prefs = (getActive() || {}).preferences || {};
setSoundPrefs(soundPrefsOf(prefs));
const kept = () => (((getActive() || {}).gameStats || {}).byMode || {})[game.key] || {};
let size = game.sizes[0].v;
let pace = paceOf(getActive(), game.key);
function paintStart() {
  document.querySelectorAll("[data-tg-game]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tgGame === game.id)));
  $("tg-title").textContent = game.title;
  $("tg-rule").textContent = game.rule;
  $("tg-about").querySelector(".info-sheet__lede").textContent = ABOUT[game.id].line;
  $("tg-info").setAttribute("aria-label", `How to play ${game.title}`);
  $("tg-info").href = ABOUT[game.id].href;
  $("tg-about").querySelector(".info-sheet__title").textContent = `How to play ${game.title}`;
  $("tg-about").querySelectorAll("a").forEach((x) => { x.href = ABOUT[game.id].href; });
  $("tg-arena").setAttribute("aria-label", game.title);
  $("tg-sizes").innerHTML = game.sizes.map((x) => `<button type="button" class="tabs__btn gx-mode" data-tg-seats="${x.v}" aria-pressed="${x.v === size}"><span class="gx-mode__label">${x.label}</span></button>`).join("");
  $("tg-pace-box").hidden = !game.pace;
  const text = ruleText(pace, speedUnit());
  $("tg-pace-in").value = String(pace);
  $("tg-pace-in").setAttribute("aria-valuetext", text);
  $("tg-pace").textContent = text;
  document.querySelectorAll("[data-tg-pace-step]").forEach((b) => b.toggleAttribute("data-end", Number(b.dataset.tgPaceStep) < 0 ? pace <= PACE.min : pace >= PACE.max));
  const list = game.seats(size), sided = list.some((x) => x.side);
  $("tg-seats").classList.toggle("is-sided", sided);
  $("tg-seats").innerHTML = list.map(({ n, name, side }) => `<li class="tg-seat" style="grid-column:${side + 1}">${mark(n)}<span class="tg-seat__name">${name}</span><span class="tg-seat__note">${n ? "Played by the game" : "Ready"}</span></li>`).join("");
}
const ABOUT = JSON.parse($("tg-abouts").textContent);
document.querySelectorAll("[data-tg-game]").forEach((b) => b.addEventListener("click", () => {
  game = GAMES.find((g) => g.id === b.dataset.tgGame);
  size = game.sizes[0].v; pace = paceOf(getActive(), game.key);
  const u = new URL(location.href);
  if (game === raid) u.searchParams.delete("game"); else u.searchParams.set("game", game.id);
  history.replaceState(history.state, "", u);
  paintStart();
}));
$("tg-sizes").addEventListener("click", (e) => { const b = e.target.closest("[data-tg-seats]"); if (!b) return; size = Number(b.dataset.tgSeats); paintStart(); $("tg-sizes").querySelector(`[data-tg-seats="${size}"]`).focus(); });
/* Kept as every game's pace is (preferences.gamePace, by the key). */
function setPace(n) {
  pace = clampPace(n);
  updateActive((p) => { p.preferences = { ...(p.preferences || {}), gamePace: { ...((p.preferences || {}).gamePace || {}), [game.key]: pace } }; return p; });
  paintStart();
}
$("tg-pace-in").addEventListener("input", () => setPace($("tg-pace-in").value));
document.querySelectorAll("[data-tg-pace-step]").forEach((b) => b.addEventListener("click", () => setPace(pace + Number(b.dataset.tgPaceStep) * PACE.step)));
paintStart();

/* ---- sound ---- */
const player = gamePlayer({ ...raid.sounds, ...tug.sounds }, prefs);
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
let state = "start", round = null, room = null, live = null, raf = 0, lastTs = 0, clock = null, right = 0, wrong = 0, ms = 0, W = 0, H = 0, vkbd = false, final = null;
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

/* The party, in a game that has its seats on a strip: a mark, a name, and
   hearts or a word. */
let partyWas = "";
function paintParty(st) {
  const list = game.party(st, size);
  $("tg-party").hidden = !list;
  const key = JSON.stringify(list);
  if (!list || key === partyWas) return;
  partyWas = key;
  $("tg-party").innerHTML = list.map((x) => `<li class="tg-who${x.out ? " is-down" : ""}">${mark(x.n)}<span class="tg-who__name">${x.name}</span><span class="tg-who__state">${x.text || Array.from({ length: x.hearts }, () => icon("heart")).join("") + `<span class="visually-hidden">${x.hearts} hearts</span>`}</span></li>`).join("");
}
function hear(st) {
  final = st;
  live.hear(st);
  paintParty(st);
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
  $("tg-stats").innerHTML = game.hud.map(([id, l]) => `<div class="gx-stat" data-hud="${id}"><dt class="gx-stat__label">${l}</dt><dd class="gx-stat__value"></dd></div>`).join("");
  paintParty(null);
  layout();
  right = wrong = ms = 0; clock = activeClock(); final = null; costs.length = 0;
  live = await game.start({ api, size, pace, wins: Number(kept().wins) || 0, say });
  room = live.room; round = live.round;
  round.resize();
  setRunning(true);
  state = "play";
  say(game.sayStart);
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
  const st = final, card = game.result(st, { won, quit }, round);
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
      const by = (p.gameStats.byMode = p.gameStats.byMode || {}), m = by[game.key] || { highScore: 0, rounds: 0 };
      m.rounds = (m.rounds || 0) + 1; m.lastPlayedAt = new Date().toISOString();
      m.bestCount = Math.max(m.bestCount || 0, card.count);
      if (won) { m.wins = (m.wins || 0) + 1; if (game.pace) m.topPace = Math.max(m.topPace || 0, pace); }
      by[game.key] = m;
      p.gameStats.rounds = (p.gameStats.rounds || 0) + 1;
      return p;
    });
  }
  $("tg-end-title").textContent = card.title;
  $("tg-end-big").textContent = card.big;
  /* What differed, seat by seat; in a game of two sides, side by side. */
  let group = "";
  const span = card.head.length;
  $("tg-end-card").innerHTML = card.rows.length ? `<table class="gx-end__table"><caption>${card.caption}</caption><thead><tr>${card.head.map((h, i) => `<th scope="col"${i ? ' class="gx-end__num"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${card.rows.map((x) => {
    const top = x.group && x.group !== group ? `<tr><th scope="rowgroup" colspan="${span}" class="tg-side">${x.group}</th></tr>` : "";
    group = x.group;
    return `${top}<tr><th scope="row">${x.name}${x.game ? '<span class="tg-played">Played by the game</span>' : ""}</th>${x.cells.map((c) => `<td class="gx-end__num">${c}</td>`).join("")}</tr>`;
  }).join("")}</tbody></table>` : "";
  root.dataset.state = "end";
  state = "end"; endedAt = performance.now();
  $("tg-input").blur();
  $("tg-again").focus({ preventScroll: true });
  $("tg-end").scrollIntoView({ block: "start", behavior: "instant" });
  $("tg-live").textContent = "";
  round = null; live = null;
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
  snapshot() { return { state, ms, right, wrong, game: game.id, size, room: final, ...(live ? live.snapshot() : {}) }; },
  frameCosts: () => costs.slice(),
};
