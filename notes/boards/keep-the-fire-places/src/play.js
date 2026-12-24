/* A private page to play Keep the Fire's places before they are built into
   the site: the real rules and the real stage, with a plain start panel,
   plain word plates and no sound. Built by ./build.mjs into ../play.js. */
import { night, CARDS, WATCH, kindOf } from "game/fire-rules.js";
import { createWood, PLACES, FIRES } from "game/fire-stage.js";
import "game/fire-figures-more.js";
import { ELDERS } from "game/fire-lines.js";
import { isBlocked } from "engine/wordfilter.js";
import { figureSvgWith } from "og/figure.js";
import { outfitSvg } from "og/outfit.js";
import RAW from "words/en-1k.json";
import { counter } from "gate/flash.mjs";

const WORDS = (Array.isArray(RAW) ? RAW : RAW.words).filter((w) => /^[a-z]{2,12}$/.test(w) && !isBlocked(w));
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stage = $("stage"), platesEl = $("plates"), typed = $("typed"), hud = $("hud"), cardsEl = $("cards"), title = $("title"), panel = $("panel"), field = $("field");
const choice = { place: "summit", way: "short", fire: "wood", pace: 40 };
let wood = null, game = null, s = null, raf = 0, last = 0, plates = new Map(), titleLeft = 0, hurt = 0, over = false;

function pickWord(kind, taken, recent) {
  const [min, max] = kindOf(kind).letters, pool = WORDS.filter((w) => w.length >= min && w.length <= max);
  for (let i = 0; i < 60; i++) { const w = pool[Math.floor(Math.random() * pool.length)]; if (!taken(w) && !recent.includes(w)) { recent.push(w); if (recent.length > 30) recent.shift(); return w; } }
  return null;
}
const keeperOf = (o) => { try { return figureSvgWith(outfitSvg, { who: "gorilla", ink: "#0b0f0e", paper: "#f1ead8", seed: "fire", ...o }); } catch { return null; } };
const say = (text, ms = 2000) => { title.textContent = text; title.classList.add("on"); titleLeft = ms; };

function begin() {
  cancelAnimationFrame(raf);
  panel.hidden = true; cardsEl.hidden = true; over = false; platesEl.innerHTML = ""; plates = new Map();
  stage.querySelectorAll("canvas, div.sheet").forEach((e) => e.remove());
  for (const e of [...stage.children]) if (e.tagName === "CANVAS" || (e.tagName === "DIV" && !e.id)) e.remove();
  const canvas = document.createElement("canvas"); canvas.className = "wood"; stage.prepend(canvas);
  wood = createWood(canvas, { reduced, keeperOf, fire: choice.fire, place: choice.place });
  const r = stage.getBoundingClientRect(); wood.resize(Math.round(r.width), Math.round(r.height));
  const recent = [];
  const on = {
    wave: ({ n, of }) => say(n === of ? "The last wave" : s && s.endless ? `Wave ${n}` : `Wave ${n} of ${of}`),
    come: (c) => { if (c.kind === "elder") say("The Elder comes"); },
    gone: ({ c, late }) => wood.scatter(c, late),
    gnats: ({ c, letter, n }) => { const at = wood.gnatPlaces({ ...c, gnats: [...c.gnats, ...Array(n).fill(letter)] }); for (let i = 0; i < n; i++) { const [x, y] = at[at.length - 1 - i]; wood.pop(x, y); } },
    flare: () => wood.flare(),
    lost: () => { hurt = 900; wood.lost(); },
    take: ({ card }) => say(card[0].toUpperCase() + card.slice(1), 1200),
    dawn: () => say("Dawn", 4000),
    out: () => say("The fire is out", 4000),
  };
  game = night({ pace: choice.pace, long: false, phone: r.width < 640, plan: choice.way === "watch" ? WATCH : null, elders: ELDERS, word: (kind, taken) => pickWord(kind, taken, recent), on: (what, d) => on[what] && on[what](d) });
  s = game.state; last = performance.now(); paint(); raf = requestAnimationFrame(frame); field.focus({ preventScroll: true });
}
function end() {
  over = true; cancelAnimationFrame(raf);
  $("end").textContent = `${s.phase === "dawn" ? "The fire lasted till dawn." : "The fire is out."} ${s.score.toLocaleString("en-US")} points, ${s.scattered} scattered, ${Math.max(0, s.wave - (s.phase === "dawn" ? 0 : 1))} ${s.endless ? "waves" : `of ${s.waves} waves`}.`;
  panel.hidden = false; $("start").focus();
}
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  const phase = s.phase, logs = s.logs;
  game.step(dt / 1000);
  if (s.over) { end(); return; }
  wood.step(dt / 1000, s.logs, s.creatures); hurt = Math.max(0, hurt - dt);
  wood.draw(s, { lightAt: game.light(), done: game.progress(), mood: s.phase === "dawn" ? "dawn" : s.phase === "out" ? "tired" : hurt > 0 || s.logs <= 1 ? "worried" : "calm" });
  lay();
  if (titleLeft > 0 && (titleLeft -= dt) <= 0) title.classList.remove("on");
  if (phase !== s.phase || logs !== s.logs) paint();
  raf = requestAnimationFrame(frame);
}
/* A plate over each creature: its word, with what is typed marked. */
function lay() {
  const seen = new Set(), W = stage.clientWidth, H = stage.clientHeight, k = wood.size;
  for (const c of s.creatures) {
    seen.add(c.id);
    let p = plates.get(c.id);
    if (!p) { p = { el: document.createElement("div"), shown: "" }; p.el.className = `plate plate--${c.kind}`; platesEl.append(p.el); plates.set(c.id, p); }
    const now = c.gnats ? c.gnats.join("") : `${c.done}|${c === s.target}|${c.text}`;
    if (now !== p.shown) { p.shown = now; p.el.classList.toggle("on", c === s.target); p.el.innerHTML = c.gnats ? "" : `<b>${esc(c.text.slice(0, c.done))}</b>${esc(c.text.slice(c.done))}`; p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; }
    if (c.gnats) { const at = wood.gnatPlaces(c); p.el.innerHTML = at.map(([x, y], i) => `<i style="left:${Math.round(x)}px;top:${Math.round(y - 6 * k)}px">${esc(c.gnats[i])}</i>`).join(""); p.el.style.transform = ""; p.el.classList.add("gnats"); continue; }
    const { x, y } = wood.place(c), up = (c.kind === "elder" ? 120 : c.kind === "boar" || c.kind === "wolf" ? 34 : 26) * k;
    const px = Math.max(4, Math.min(W - p.w - 4, x - p.w / 2)), py = Math.max(4, Math.min(H - p.h - 4, y - up - p.h));
    p.el.style.transform = `translate(${Math.round(px)}px,${Math.round(py)}px)`;
  }
  for (const [id, p] of plates) if (!seen.has(id)) { p.el.remove(); plates.delete(id); }
}
function paint() {
  hud.textContent = `Wave ${Math.max(1, s.wave)}${s.endless ? "" : ` of ${s.waves}`}   Logs ${s.logs}   Score ${s.score.toLocaleString("en-US")}${s.flares ? `   flare x${s.flares}` : ""}`;
  const c = s.target, card = s.phase === "rest" ? s.card : null, text = card || (s.flareAt ? "flare" : c ? c.text : ""), at = card ? s.cardAt : s.flareAt || (c ? c.done : 0);
  typed.innerHTML = text ? `<b>${esc(text.slice(0, at))}</b><span class="cur"></span>${esc(text.slice(at))}` : `<span class="cur"></span><span class="hint">${s.phase === "rest" ? "Type a card's word" : "Type a word you see"}</span>`;
  typed.classList.toggle("bad", !!s.slipped);
  if (s.phase === "rest") { cardsEl.hidden = false; cardsEl.innerHTML = `<p>Type a word to take it</p><ul>${s.cards.map((x) => `<li class="${x === s.card ? "on" : ""}"><span class="name"><b>${x === s.card ? x.slice(0, s.cardAt) : ""}</b>${x === s.card ? x.slice(s.cardAt) : x}</span><span>${esc(CARDS[x].does(s.has[x] || 0))}</span></li>`).join("")}</ul>`; } else cardsEl.hidden = true;
}
function key(ch) { if (!game || over) return; game.key(ch); paint(); }
document.addEventListener("keydown", (e) => {
  if (panel.hidden === false || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "Enter" || e.key === "Backspace") { game.letGo(); paint(); e.preventDefault(); return; }
  if (e.key === "Escape") { s.over = true; end(); return; }
  if (e.key.length === 1 && e.target !== field) { key(e.key.toLowerCase()); e.preventDefault(); }
});
/* A phone's keyboard types into the field; each letter goes to the game. */
field.addEventListener("input", () => { for (const ch of field.value.toLowerCase()) key(ch); field.value = ""; });
stage.addEventListener("pointerdown", () => { if (panel.hidden) field.focus({ preventScroll: true }); });
addEventListener("resize", () => { if (wood && panel.hidden) { const r = stage.getBoundingClientRect(); wood.resize(Math.round(r.width), Math.round(r.height)); } });

/* The start panel. */
function group(id, key, items) {
  const box = $(id);
  box.innerHTML = items.map(([v, label]) => `<button type="button" data-v="${v}" aria-pressed="${String(choice[key] === v)}">${label}</button>`).join("");
  box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; choice[key] = b.dataset.v; for (const x of box.children) x.setAttribute("aria-pressed", String(x === b)); if (key === "place" || key === "fire") preview(); });
}
group("places", "place", [["clearing", "The clearing"], ["river", "The river"], ["snow", "The snow"], ["summit", "The summit"]]);
group("ways", "way", [["short", "Short night"], ["watch", "The watch"]]);
group("fires", "fire", Object.keys(FIRES).map((f) => [f, f[0].toUpperCase() + f.slice(1)]));
const paceEl = $("pace"); paceEl.addEventListener("input", () => { choice.pace = Number(paceEl.value); $("pace-now").textContent = `${choice.pace} wpm`; });
$("start").addEventListener("click", begin);
/* Behind the panel, the place chosen, still. */
function preview() {
  cancelAnimationFrame(raf);
  for (const e of [...stage.children]) if (e.tagName === "CANVAS" || (e.tagName === "DIV" && !e.id)) e.remove();
  const canvas = document.createElement("canvas"); canvas.className = "wood"; stage.prepend(canvas);
  wood = createWood(canvas, { reduced: true, keeperOf, fire: choice.fire, place: choice.place });
  const r = stage.getBoundingClientRect(); wood.resize(Math.round(r.width), Math.round(r.height));
  const still = { creatures: [], logs: 5, waves: 5, wave: 1, phase: "wave" };
  let n = 0; const tick = () => { wood.step(0.016, 5, []); wood.draw(still, { lightAt: 0.45, done: 0, mood: "calm" }); if (++n < 40) raf = requestAnimationFrame(tick); }; tick();
}
/* ---- counting flashes (scripts/lib/flash.mjs), for the session that checks this page ----
   The page plays itself at exactly 60 frames to the second, with no clock:
   a typist at `wpm` types the nearest word, takes a flare when one is
   offered and uses it on a crowd. Each frame is put together as the browser
   shows it (the kept picture, the edge of the light, the dawn, the fire's
   glow, what moves, and every plate and panel as a pale box) and given to
   the counter. `skip` plays on unseen, with a quicker typist, until a wave. */
function typistOf(wpm) {
  let wait = 0.3; const gap = 12 / wpm;
  return (dt) => { wait -= dt; let n = 0; while (wait <= 0 && n++ < 6) { wait += gap;
    if (s.phase === "rest") { const want = s.card || (s.cards.includes("flare") ? "flare" : s.cards.includes("kindle") ? "kindle" : s.cards[0]); if (want) game.key(want[s.card ? s.cardAt : 0]); continue; }
    if (s.phase !== "wave") continue;
    if (s.flareAt) { game.key("flare"[s.flareAt]); continue; }
    if (s.target) { game.key([...s.target.text][s.target.done]); continue; }
    const lit = s.creatures.filter((c) => c.p <= game.light()).length;
    if (s.flares > 0 && lit >= 3) { game.key("f"); continue; }
    const c = s.creatures.slice().sort((a, b) => a.p - b.p)[0]; if (!c || c.p > 0.9) continue;
    game.key(c.gnats ? c.gnats[0] : c.text[0]); } };
}
function compose(x, cw, ch, z) {
  const ground = stage.querySelector(":scope > canvas"), live = stage.querySelector("canvas.wood"), q = wood.sheets, more = wood.layers, W = stage.clientWidth, H = stage.clientHeight, box = stage.getBoundingClientRect();
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.drawImage(ground, 0, 0, cw, ch);
  x.setTransform(1 / z, 0, 0, 1 / z, 0, 0);
  /* a place with hours: day's end over the night, as much as shows; then each layer of cloud where it has drifted to, inside its edge */
  if (more.dusk && more.dusk.a > 0) { x.globalAlpha = more.dusk.a; x.drawImage(more.dusk.cv, 0, 0, W, H); x.globalAlpha = 1; }
  for (const cl of more.clouds) { x.save(); x.beginPath(); cl.pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); x.drawImage(cl.cv, cl.x, 0, W * 2, H); x.restore(); }
  const pale = Math.max(0, q.dawn), dark = 0.5 * (1 - pale * 0.7);
  if (q.lit) { x.save(); x.translate(q.cx, q.cy); x.scale(q.rx * q.ring * 1.12, q.ry * q.ring * 1.12); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(4,6,20,0)"); g.addColorStop(0.8, "rgba(4,6,20,0)"); g.addColorStop(1, `rgba(4,6,20,${dark})`); x.fillStyle = g; x.fillRect(-50, -50, 100, 100); x.restore(); }
  else { x.fillStyle = `rgba(4,6,20,${0.62 * (1 - pale * 0.7)})`; x.fillRect(0, 0, W, H); }
  if (pale > 0) { x.globalCompositeOperation = "soft-light"; x.globalAlpha = pale * 0.9; x.fillStyle = "#d9b0a4"; x.fillRect(0, 0, W, H); }
  if (q.glow > 0) { x.globalCompositeOperation = "screen"; x.globalAlpha = Math.max(0, q.glow); x.save(); x.translate(q.cx, q.cy); x.scale(q.rx * 0.62, q.ry * 0.62); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), [r, gg, b] = q.light; g.addColorStop(0, `rgba(${r},${gg},${b},.85)`); g.addColorStop(0.46, `rgba(${r},${gg},${b},.3)`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.drawImage(live, 0, 0, W, H);
  const pane = (el, col) => { if (!el || el.hidden) return; const r = el.getBoundingClientRect(); if (!r.width) return; x.fillStyle = col; x.fillRect(r.left - box.left, r.top - box.top, r.width, r.height); };
  for (const el of platesEl.querySelectorAll(".plate:not(.gnats), .plate.gnats i")) pane(el, "#fbfaf6");
  pane(cardsEl, "rgba(251,250,246,.97)"); pane(typed, "#fbfaf6"); pane(hud, "rgba(8,10,22,.72)"); if (title.classList.contains("on")) pane(title, "rgba(8,10,22,.72)");
}
function measure({ place = "river", way = "short", fire = "wood", pace = 60, windows = [{ secs: 15 }], z = 4 } = {}) {
  Object.assign(choice, { place, way, fire, pace }); begin(); cancelAnimationFrame(raf);
  const W = stage.clientWidth, H = stage.clientHeight, cw = Math.max(8, Math.round(W / z)), ch = Math.max(8, Math.round(H / z)), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
  const x = cv.getContext("2d", { willReadFrequently: true }), dt = 1 / 60, out = []; let clock = 0;
  const one = (typist, seen, c, f) => { const phase = s.phase, logs = s.logs; typist(dt); game.step(dt); if (s.over) return false; wood.step(dt, s.logs, s.creatures); hurt = Math.max(0, hurt - dt * 1000); if (titleLeft > 0 && (titleLeft -= dt * 1000) <= 0) title.classList.remove("on"); if (!seen) return true;
    /* the cloud keeps the round's own time here, not the wall's */
    for (const cv of stage.querySelectorAll(".gx-fire__cloud canvas")) for (const a of cv.getAnimations()) { a.pause(); a.currentTime = (clock += 0) + f * dt * 1000; }
    wood.draw(s, { lightAt: game.light(), done: game.progress(), mood: s.phase === "dawn" ? "dawn" : s.phase === "out" ? "tired" : hurt > 0 || s.logs <= 1 ? "worried" : "calm" }); lay(); if (phase !== s.phase || logs !== s.logs) paint(); else if (f % 6 === 0) paint(); compose(x, cw, ch, z); c.see(x.getImageData(0, 0, cw, ch).data, f * dt); return true; };
  for (const win of windows) {
    if (s.over) { out.push({ ...win, ended: true }); continue; }
    if (win.wave) { const quick = typistOf(pace * 1.7); let n = 0; while (!s.over && n++ < 60 * 60 * 40 && !(s.wave >= win.wave && s.phase === "wave" && s.waveT >= (win.waveT || 0))) one(quick, false); }
    if (s.over) { out.push({ ...win, ended: true }); continue; }
    const c = counter(cw, ch, z), typist = typistOf(pace); let f = 0; const from = { wave: s.wave, logs: s.logs };
    for (; f < win.secs * 60; f++) if (!one(typist, true, c, f)) break;
    const secs = f / 60, sum = secs >= 1 ? c.sum(secs) : null;
    clock += f * dt * 1000;
    out.push({ ...win, from, to: { wave: s.wave, phase: s.phase, logs: s.logs }, dusk: +(wood.layers.dusk ? wood.layers.dusk.a : 0).toFixed(2), secs: +secs.toFixed(1), light: sum && sum.light, red: sum && sum.red });
  }
  over = true; return { place, way, fire, pace, w: W, h: H, phone: W < 640, out };
}
window.__play = { get state() { return s; }, get wood() { return wood; }, choice, begin, PLACES, measure, shot(z = 1) { const cv = document.createElement("canvas"); cv.width = Math.round(stage.clientWidth / z); cv.height = Math.round(stage.clientHeight / z); compose(cv.getContext("2d"), cv.width, cv.height, z); return cv.toDataURL("image/jpeg", 0.8); } };
preview();
