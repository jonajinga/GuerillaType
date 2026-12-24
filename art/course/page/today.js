/* Today's two games as they are on the site, on this page: their own files,
   given what the site's shell gives them and no more. */
import race from "../../../src/assets/js/games/race.js";
import golf from "../../../src/assets/js/games/golf.js";
const GAMES = { race, golf };
let now = null;

export function stopToday() { if (!now) return; cancelAnimationFrame(now.raf); try { now.game.destroy(); } catch { /* nothing was begun */ } now.box.innerHTML = ""; now.box.hidden = true; now.go.hidden = false; now = null; }

export async function startToday(id, box, go, mode) {
  stopToday(); const def = GAMES[id]; box.hidden = false; go.hidden = true;
  const hud = typeof def.hud === "function" ? def.hud(mode) : def.hud;
  box.innerHTML = `<div class="gx-arena" id="gx-arena"><dl class="gx-stats">${hud.map((v) => `<div class="gx-stat"><dt class="gx-stat__label">${v.label}</dt><dd class="gx-stat__value" data-hud="${v.id}"></dd></div>`).join("")}</dl><div class="gx-stage" id="gx-stage"></div><div class="gx-line" id="gx-line"><div class="gx-typed" id="gx-typed"></div><input id="today-input" class="gx-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type here"></div></div><p class="said" role="status"></p>`;
  const stage = box.querySelector(".gx-stage"), input = box.querySelector("input"), me = { box, go, raf: 0, ms: 0, on: true }; now = me;
  const api = { stage, line: box.querySelector(".gx-line"), get width() { return stage.clientWidth; }, get height() { return stage.clientHeight; }, reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, get gameMs() { return me.ms; }, buffer: "", unit: "wpm", pace: null, weight: 1, rand: null, ticketDay: "", hud: (k, v) => { const e = box.querySelector(`[data-hud="${k}"]`); if (e && e.textContent !== v) e.textContent = v; }, sound() {}, say() {}, nextKey() {}, hint() {}, lost() {}, bump() {}, streak() {}, setBuffer() {}, instead() {},
    end(o) { if (!me.on) return; me.on = false; cancelAnimationFrame(me.raf); const s = me.game.summary(o || {}); const say = `${s.title}. ${id === "race" ? def.formatScore(s.score, "wpm") : `${s.score} points`}`; me.game.destroy(); box.innerHTML = `<p class="said" role="status">${say}</p>`; go.hidden = false; now = null; } };
  me.game = await def.create(api, mode); if (now !== me) return; me.game.resize && me.game.resize(stage.clientWidth, stage.clientHeight); me.game.start();
  let last = performance.now(); const loop = (t) => { if (!me.on) return; const dt = Math.min(250, t - last); last = t; me.ms += dt; me.game.frame(dt); if (me.on) me.raf = requestAnimationFrame(loop); }; me.raf = requestAnimationFrame(loop);
  const key = (ch) => { if (!me.on) return; const r = me.game.key(ch); if (me.on) { me.game.paintLine("", r === "bad"); me.game.afterKey && me.game.afterKey(); } };
  input.addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey) return; if (e.key === "Backspace") { e.preventDefault(); me.game.backspace && me.game.backspace(e.altKey); } else if (e.key === "Escape") stopToday(); else if ([...e.key].length === 1) { e.preventDefault(); key(e.key); } });
  input.addEventListener("beforeinput", (e) => { e.preventDefault(); if (e.inputType === "deleteContentBackward") me.game.backspace && me.game.backspace(false); else for (const ch of e.data || "") key(ch); });
  input.focus({ preventScroll: true });
}
