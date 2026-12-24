/* The page of the trial. */
import { FORD } from "../../../src/assets/js/games/bout/ford.js"; import { CANYON } from "../../../src/assets/js/games/bout/canyon.js"; import { SNOW } from "../../../src/assets/js/games/bout/snow.js";
import { createBattleStage, FIVE } from "../../../src/assets/js/games/bout/battle-stage.js";
import { createTugStage } from "../../../src/assets/js/games/bout/tug-stage.js"; import { boutSound } from "../../../src/assets/js/games/bout/sound.js";
import { PEOPLE } from "./people.js"; import { soloRound, raidRound, tugRound } from "./rounds.js"; import { keyMs } from "../../../src/assets/js/games/pace.js";
import WORDS from "../../../src/data/words/en-1k.json";

const real = window.fetch; window.fetch = (u, o) => (String(u).endsWith("/data/words/en-1k.json") ? Promise.resolve(new Response(JSON.stringify(WORDS))) : real(u, o));
const $ = (id) => document.getElementById(id), coarse = matchMedia("(pointer: coarse)").matches, HEART = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17C4 12.500 2 9.500 2 6.500A4.200 4.200 0 0110 4.600 4.200 4.200 0 0118 6.500C18 9.500 16 12.500 10 17z"/></svg>';
const GAMES = {
  boss: { title: "Boss Battle", place: "The drowned lock", where: "lock", rule: "Type words to hit it. When it winds up, finish your word or type the guard word.", make: (el, o) => createBattleStage(el, { players: PEOPLE.slice(0, 1), ...o }), round: soloRound, won: "You won", lost: "You were beaten" },
  raid: { title: "Boss raid", place: "The mountain's forge", where: "forge", rule: "Hit the boss together. Type rally to bring back a friend.", make: (el, o) => createBattleStage(el, { players: PEOPLE.slice(0, 4), top: () => 52, ...o }), round: raidRound, won: "The raid is won", lost: "The party is down" },
  tug: { title: "Tug of War", place: "The ford", where: "ford", rule: "Two sides, one rope. Land a word before each beat.", make: (el, o) => createTugStage(el, { place: TUGS[tugAt][0], players: PEOPLE.slice(0, 6), ...o }), round: tugRound, won: "Your side wins", lost: "Their side wins" },
};
/* Tug of War's three places, and the sound of each. */
const LAIRS = ["The print shop", "The ring of stones", "The mountain's forge", "The drowned lock", "The clock tower"];
const TUGS = [[FORD, "ford"], [CANYON, "bridge"], [SNOW, "snow"]]; let tugAt = 0;
let id = "boss", stage = null, round = null, ctx = null, snd = null, on = true, less = matchMedia("(prefers-reduced-motion: reduce)").matches, pace = 40, state = "wait", watch = null, last = 0, hudWas = "", token = 0, stateT = 0;
const SILENT = new Proxy({}, { get: () => () => {} }), costs = [], PLACE = { typo: "press", slow: "hill", shift: "forge", back: "lock", dead: "belfry" };
let heardAt = "", from = 0;
/* The sound of the place that is up; asked for by a boss, it changes place. */
const sound = (boss) => { if (boss && ctx && PLACE[boss] !== heardAt) { if (snd) snd.stop(0.8); heardAt = PLACE[boss]; snd = boutSound(ctx, heardAt); snd.set(on); } return snd || SILENT; };
const put = (el, v) => { if (el.textContent !== v) el.textContent = v; };

const api = () => { const el = $("today-stage"); return { stage: el, get width() { return el.clientWidth; }, get height() { return el.clientHeight; }, get reduced() { return less; }, pace, weight: 1, rand: null, sound() {}, hud(k, v, most) { const h = $("today-hud"); h.dataset[k] = v; put(h, k === "won" ? `Pulls ${v}` : h.dataset.hearts != null ? `Hearts ${h.dataset.hearts}, combo ${h.dataset.combo || "x1.0"}` : `Pulls ${h.dataset.won || "0 to 0"}`); void most; }, nextKey() {}, say(t) { put($("say"), t); }, streak() {}, lost() {}, end() {} }; };
function clear() { token++; if (watch) clearInterval(watch); watch = null; if (round) { round.stop(); round = null; } if (snd) { snd.stop(); snd = null; } heardAt = ""; for (const q of ["today-hud"]) for (const k of Object.keys($(q).dataset)) delete $(q).dataset[k]; $("today-stage").innerHTML = ""; $("today-stage").className = "today__stage"; $("gx-typed").innerHTML = ""; $("gx-typed").className = "gx-typed"; document.body.classList.remove("playing"); }
const show = (s) => { state = s; stateT = performance.now(); $("start").hidden = s !== "wait"; $("end").hidden = true; $("cab").dataset.state = s; $("hud").hidden = id === "tug"; if (s === "wait") $("hud").innerHTML = `<b>${id !== "tug" ? LAIRS[from] : GAMES[id].place}</b>`; $("note").hidden = true; };

async function open(next, keep = false) {
  clear(); id = next; const G = GAMES[id], mine = token; for (const b of document.querySelectorAll("[data-game]")) b.setAttribute("aria-pressed", String(b.dataset.game === id));
  put($("title"), G.title); put($("rule"), G.rule); $("pace-row").hidden = id === "tug"; show("wait"); hudWas = "";
  if (!keep) { if (stage) stage.destroy(); stage = G.make($("stage"), { reduced: less }); } const el = $("stage"); await stage.resize(el.clientWidth, el.clientHeight); if (id !== "tug") await stage.show(Object.keys(FIVE)[from]); if (mine !== token) return; $("bosses").hidden = id === "tug"; $("tugs").hidden = id !== "tug";
  if (id === "tug") stage.reset(); else stage.wait(); peek(); window.__trial = trial;
}
/* Today's stage before a round: the game as its start screen leaves it. */
async function peek() { const mine = token; $("gx-typed").innerHTML = ""; const r = await GAMES[id].round({ from, api: api(), stage: quiet(), sound: () => SILENT, end() {}, pace, say() {} }); if (mine !== token || state !== "wait") { return; } if (id !== "tug") r.round.tell("arrive", { boss: r.round.battle.boss(), line: r.round.battle.boss().rule }); $("gx-typed").innerHTML = ""; r.stop(); $("today-stage").classList.add(id === "tug" ? "tw" : "gx-boss"); if (id !== "tug") $("today-stage").dataset.boss = Object.keys(FIVE)[from]; }
const quiet = () => new Proxy({}, { get: (_, k) => (k === "beast" ? { pose: "" } : k === "show" ? () => new Promise(() => {}) : () => {}), set: () => true });

async function play({ near = null, typist = false } = {}) {
  const G = GAMES[id], first = id === "boss" && near ? 4 : from; if (state !== "wait") { await open(id, true); } clear(); const mine = token; if (id !== "tug") { await stage.show(Object.keys(FIVE)[first]); if (mine !== token) return; } if (id === "tug") stage.reset(); else if (stage.beast.pose === "lurk") stage.reset(false); else stage.wait(); show("play"); document.body.classList.toggle("playing", coarse && !typist);
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); if (id !== "boss") { snd = boutSound(ctx, id === "raid" ? PLACE[Object.keys(FIVE)[first]] : TUGS[tugAt][1]); snd.set(on); } } catch { snd = null; }
  if (!typist) $("type").focus({ preventScroll: true }); fit();
  const r = await G.round({ api: api(), stage, sound, pace, from: first, say: (t) => put($("say"), t), end: (won) => finish(won) }); if (mine !== token) { r.stop(); return; } round = r; last = performance.now(); r.start();
  if (near != null) setTimeout(() => { if (mine === token) r.near(near); }, id === "tug" ? 1900 : 2900);
  if (typist) { let n = 0; watch = setInterval(() => { if (!round || state !== "play") return; n++; if (near === false && performance.now() - stateT > (id === "tug" ? 1900 : 3000)) return; const k = round.want(); if (k == null) return; if (n % 37 === 0) press("~"); else press(k); }, keyMs(Math.max(pace, 45)) * 0.86); }
}
function finish(won) {
  if (state === "over") return; state = "over"; stateT = performance.now(); if (watch) clearInterval(watch); const mine = token, wait = won && id !== "tug" ? 3400 : id === "tug" ? 1500 : 1700; setTimeout(() => { if (mine !== token) return; stage.end(won); if (won) sound().win(); else sound().lose(); }, wait);
  setTimeout(() => { if (mine !== token) return; put($("end-title"), won ? GAMES[id].won : GAMES[id].lost); $("end-facts").innerHTML = round.facts().map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(""); $("end").hidden = false; document.body.classList.remove("playing"); fit(); if (!coarse) $("again").focus({ preventScroll: true }); }, wait + 2600);
}
function press(ch) {
  if (!round || state !== "play") return; const t0 = performance.now(), got = round.round.key(ch); if (got === "ignore") return;
  if (got === "bad") { sound().wrong(); if (stage.wrong) stage.wrong(0); round.round.paintLine(null, true); clearTimeout(press.t); press.t = setTimeout(() => { if (round) round.round.paintLine(null, false); }, 170); } else { sound().key(round.combo()); round.round.afterKey(); }
  if (stage.keyed) stage.keyed(); trial.keys.push(performance.now() - t0);
}
/* ---- the page's own ---- */
const KEYS = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || state !== "play") return; if (e.key === "Backspace") { round && round.round.backspace(false); e.preventDefault(); } else if (e.key === "Enter") { round && round.round.enter(); e.preventDefault(); } else if (e.key === "Escape") { open(id, true); } else if ([...e.key].length === 1) { press(e.key); e.preventDefault(); } };
$("type").addEventListener("keydown", KEYS); $("type").addEventListener("input", (e) => { if (e.data) for (const ch of e.data) press(ch); else if (/^delete/.test(e.inputType || "") && round) round.round.backspace(false); $("type").value = " "; }); $("cab").addEventListener("click", (e) => { if (state === "play" && !e.target.closest("button")) $("type").focus({ preventScroll: true }); });
$("go").onclick = () => play(); $("again").onclick = () => play(); $("watch").onclick = () => play({ typist: true }); $("win").onclick = () => play({ near: true, typist: true }); $("loss").onclick = () => play({ near: false, typist: true });
for (const b of document.querySelectorAll("[data-game]")) b.onclick = () => { history.replaceState(null, "", "#" + b.dataset.game); open(b.dataset.game); };
for (const b of document.querySelectorAll("[data-boss]")) b.onclick = () => { from = Number(b.dataset.boss); for (const q of document.querySelectorAll("[data-boss]")) q.setAttribute("aria-pressed", String(q === b)); open(id, true); };
for (const b of document.querySelectorAll("[data-tug]")) b.onclick = () => { tugAt = Number(b.dataset.tug); for (const q of document.querySelectorAll("[data-tug]")) q.setAttribute("aria-pressed", String(q === b)); open("tug"); };
for (const b of document.querySelectorAll("[data-pace]")) b.onclick = () => { pace = Math.max(15, Math.min(130, pace + Number(b.dataset.pace))); put($("pace"), `${pace} wpm`); };
for (const b of document.querySelectorAll(".js-sound")) b.onclick = () => { on = !on; for (const q of document.querySelectorAll(".js-sound")) q.setAttribute("aria-pressed", String(on)); sound().set(on); };
$("less").setAttribute("aria-pressed", String(less)); $("less").onclick = () => { less = !less; $("less").setAttribute("aria-pressed", String(less)); $("today").toggleAttribute("data-reduced", less); open(id); }; $("today").toggleAttribute("data-reduced", less);
$("leave").onclick = () => open(id, true);

function hud() {
  if (!round || state === "wait") return; const q = round.hud(), bar = $("hud").querySelector(".hp i"); if (bar && q.hp != null) { const v = `scaleX(${Math.max(0, q.hp).toFixed(3)})`; if (bar.dataset.v !== v) bar.style.transform = bar.dataset.v = v; } const key = JSON.stringify({ ...q, hp: 0 }); if (key === hudWas) return; hudWas = key; const hearts = (n, most) => Array.from({ length: most }, (_, i) => `<i class="${i < n ? "" : "gone"}">${HEART}</i>`).join("");
  $("hud").innerHTML = id === "tug" ? "" : `<div class="boss"><b>${q.name}</b><span class="hp"><i style="transform:scaleX(${Math.max(0, q.hp).toFixed(3)})"></i></span></div>${q.seats ? `<div class="seats">${q.seats.map((s, i) => `<span class="${s.hearts > 0 ? "" : "down"}"><u style="background:${PEOPLE[i].color}"></u>${s.name}<em aria-label="${s.hearts} hearts">${s.hearts > 0 ? hearts(s.hearts, 3) : "Down"}</em></span>`).join("")}</div>` : `<div class="hearts" aria-label="${Math.max(0, q.hearts)} hearts">${hearts(q.hearts, q.most)}</div>`}`;
  $("note").hidden = !q.rule; if (q.rule) put($("note"), q.rule);
}
const trial = { keys: [], costs, flash: null, press, get round() { return round; }, get stage() { return stage; }, get state() { return state; }, play, open, set pace(v) { pace = v; }, step: null };
function frame(now) {
  requestAnimationFrame(frame); if (!stage || trial.hold) return; const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; const t0 = performance.now(); let o = {};
  if (round && (state === "play" || (state === "over" && performance.now() - stateT < 1200))) o = round.frame(dt * 1000) || {}; stage.step(dt, o); stage.draw(); hud(); costs.push(performance.now() - t0); if (costs.length > 2000) costs.shift(); if (trial.onframe) trial.onframe(dt);
}
/* The stage fills what the phone's keyboard leaves. */
function fit() { const v = window.visualViewport, c = $("cab"); if (document.body.classList.contains("playing") && v) { c.style.height = `${Math.round(v.height)}px`; c.style.transform = `translateY(${Math.round(v.offsetTop)}px)`; } else { c.style.height = ""; c.style.transform = ""; } }
if (window.visualViewport) { visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }
let sizing = 0; new ResizeObserver(() => { clearTimeout(sizing); sizing = setTimeout(async () => { const e = $("stage"); if (stage) { await stage.resize(e.clientWidth, e.clientHeight); if (state === "wait" && id !== "tug") stage.wait(); } if (round && round.round.resize) round.round.resize(); }, 60); }).observe($("stage"));
document.addEventListener("visibilitychange", () => { if (round && round.room) round.room.hold(document.hidden); if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
const start = location.hash.slice(1); open(GAMES[start] ? start : "boss"); requestAnimationFrame(frame);
