/* Punctuation Storm at the lighthouse. The rules are the site's own
   (games/storm-rules.js) and so is the score. Each line hangs under a scrap
   of cloud; the lamp's beam falls on the one being typed, and every mark in
   it strikes the sea in its own way. */
import { MODE_POOLS, scoreFor } from "../../src/assets/js/engine/punct-fragments.js";
import { fingerForKey } from "../../src/assets/js/engine/layouts.js";
import { STORM, loadAt, makeStorm } from "../../src/assets/js/games/storm-rules.js";
import { hardestKey } from "../../src/assets/js/games/storm.js";
import { openStorm, STRIKE } from "./storm-scene.js";
import { scale, walker } from "./sound.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* D minor, five notes, plucked; the morning is in D major. */
const N = scale(146.8, [0, 3, 5, 7, 10]), MAJ = scale(146.8, [0, 2, 4, 7, 9]), HARP = [[1, 1, 1], [2, 0.3, 0.5], [3.01, 0.12, 0.3]];
export const stormGround = { sea: { hz: 340, q: 0.3, peak: 0.13, swell: [0.12, 0.5], sweep: 150 }, rain: { hz: 5200, q: 0.4, type: "bandpass", peak: 0.034 }, wind: { hz: 520, q: 3.2, type: "bandpass", peak: 0.07, swell: [0.07, 0.6], sweep: 210 }, low: { chord: [73.4, 110], peak: 0.045 } };
const thunder = (S, big, pan) => { S.tap(180, { ms: big ? 2300 : 1300, peak: big ? 0.42 : 0.22, q: 0.4, a: 0.12, at: 160, to: 48, type: "lowpass", wet: 0.7, pan }); S.tap(90, { ms: 1500, peak: big ? 0.3 : 0.14, q: 0.6, a: 0.3, at: 700, to: 44, type: "lowpass", wet: 0.6, pan }); };
/* Each mark's own sound. */
const HEARD = {
  rain: (S, p) => [0, 70, 150, 210].forEach((a, i) => S.note(N(13 - i), { ms: 130, peak: 0.06, at: a + 260, to: N(13 - i) * 1.3, pan: p, wet: 0.6 })),
  hail: (S, p) => [0, 90, 160].forEach((a) => S.tap(3100, { ms: 34, peak: 0.13, q: 5, at: a + 380, pan: p, wet: 0.4 })),
  gulls: (S, p) => [0, 210].forEach((a) => S.note(1180, { ms: 170, peak: 0.034, at: a + 60, to: 830, wave: "triangle", a: 0.03, pan: p, wet: 0.8 })),
  wind: (S, p) => S.tap(620, { ms: 700, peak: 0.13, q: 2.4, a: 0.16, to: 1900, pan: p, wet: 0.5 }),
  bolt: (S, p) => thunder(S, true, p),
  spout: (S, p) => S.note(N(3), { ms: 900, peak: 0.07, a: 0.2, to: N(8), wave: "triangle", pan: p, wet: 0.7 }),
  wave: (S, p) => S.tap(500, { ms: 1000, peak: 0.17, q: 0.5, a: 0.3, to: 1500, pan: p, wet: 0.3 }),
  spark: (S, p) => { thunder(S, false, p); [0, 60].forEach((a) => S.tap(5400, { ms: 30, peak: 0.05, q: 6, at: a, pan: p })); },
};
export default {
  id: "storm", name: "Punctuation Storm", lineHint: "Type a line exactly", ground: stormGround, open: openStorm,
  hud: [{ id: "time", label: "Time" }, { id: "score", label: "Score" }, { id: "shields", label: "Lamps", hearts: true }, { id: "combo", label: "Combo" }],
  create(api, mode) {
    const sc = api.scene, st = sc.st, S = api.voice, walk = walker(12), pool = MODE_POOLS[mode] || MODE_POOLS.mixed, layer = document.createElement("div"); layer.className = "wd-words"; api.stage.append(layer);
    let W = api.width, H = api.height, fs = 18, lanes = 2, score = 0, cleared = 0, combo = 0, best = 0, leaks = 0, won = false, hint = null, over = false;
    const hands = matchMedia("(any-pointer: fine)").matches && !matchMedia("(pointer: coarse)").matches;
    const storm = makeStorm({ pace: api.pace, pool, on: (what, f) => (what === "spawn" ? came(f) : what === "leak" ? leak(f) : outlasted()) });
    const hud = () => { api.hud("score", score.toLocaleString()); api.hud("time", Math.max(0, Math.ceil((STORM.LENGTH_MS - api.gameMs) / 1000)) + "s"); api.hud("shields", storm.shields, STORM.SHIELDS); api.hud("combo", String(combo)); };
    const laneW = () => W / lanes, wide = (f) => f.text.length * 0.6 * fs + 25, fall = () => H - (sc.spot.sea - 62) * st.S - fs * 1.6 - 26, pan = (f) => ((f.lane + 0.5) / lanes - 0.5) * 1.2;
    function place(f) { const ww = wide(f), x = Math.max(4, Math.min(W - ww - 4, f.lane * laneW() + (laneW() - ww) / 2)), y = 26 + f.p * fall(); f.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; f.ux = st.x(x + ww / 2); f.uy = st.y(y + fs * 0.8); if (hint && hint.f === f) { const right = x + ww + 10 + hint.w <= W; const below = !right && x - 10 - hint.w < 0; hint.el.style.transform = `translate3d(${(right ? x + ww + 10 : below ? Math.max(4, Math.min(W - hint.w - 4, x)) : x - 10 - hint.w).toFixed(1)}px,${(below ? y + fs * 1.6 + 8 : y - 9).toFixed(1)}px,0)`; } }
    const dropHint = (f) => { if (hint && hint.f === f) { hint.el.remove(); hint = null; } };
    function showHint(f) { if (hint) dropHint(hint.f); const ch = hardestKey(f.text), finger = hands ? fingerForKey(ch, "qwerty") : null, side = finger ? (finger[0] === "L" ? "left hand" : "right hand") : "", el = document.createElement("div"); el.className = "wd-key"; el.innerHTML = `<kbd>${esc(ch)}</kbd>${side ? `<span>${side}</span>` : ""}`; if (!side) el.style.paddingRight = "4px"; layer.append(el); hint = { f, el, w: el.offsetWidth }; }
    function paint(buf) { for (const f of storm.live) { const n = buf && f.text.startsWith(buf) ? buf.length : 0; if (f.n === n) continue; f.n = n; f.tx.innerHTML = `<span class="done">${esc(f.text.slice(0, n))}</span><span>${esc(f.text.slice(n))}</span>`; f.el.classList.toggle("is-target", n > 0); } }
    function came(f) {
      const crowd = (i) => storm.live.filter((o) => o !== f && o.lane === i && (o.p < 0.25 || (1 - o.p) * o.fallMs > f.fallMs * 0.88)).length, all = Array.from({ length: lanes }, (_, i) => i), least = Math.min(...all.map(crowd)), from = all.filter((i) => crowd(i) === least), el = document.createElement("div"), tx = document.createElement("span");
      el.className = "wd-slate"; Object.assign(f, { lane: from[Math.floor(Math.random() * from.length)], el, tx, n: -1 }); el.append(sc.cloudlet(wide(f)), tx); layer.append(el); if (api.gameMs < STORM.OPENING_MS) showHint(f); paint(api.buffer); place(f); S.tap(260, { ms: 500, peak: 0.07, q: 0.6, a: 0.12, pan: pan(f), type: "lowpass" }); api.say(f.text.split("").join(" "));
    }
    const gone = (f, how) => { f.el.classList.add(how); setTimeout(() => f.el.remove(), api.reduced ? 0 : 300); dropHint(f); };
    function leak(f) { gone(f, "is-missed"); leaks++; combo = 0; if (api.buffer && f.text.startsWith(api.buffer) && !storm.live.some((o) => o.text.startsWith(api.buffer))) api.setBuffer(""); sc.leaked(f.ux); S.tap(420, { ms: 700, peak: 0.36, q: 0.4, to: 120, type: "lowpass", pan: pan(f) }); S.tap(2400, { ms: 620, peak: 0.08, q: 0.6, a: 0.05, at: 120, to: 700 }); S.note(N(2), { ms: 700, peak: 0.12, wave: "triangle", at: 160, to: N(1) }); hud(); api.say(`Leak. ${storm.shields} lamps left.`); if (storm.shields <= 0) { over = true; for (const o of storm.live) gone(o, "is-missed"); api.end({ title: "The storm wins" }); } }
    function outlasted() { won = over = true; hud(); for (const f of storm.live) gone(f, "is-caught"); api.end({ won: true, title: "You outlasted the storm" }); }
    function strike(ch, f) { const kind = STRIKE(ch); if (kind) { const seen = sc.struck(kind, f.ux, f.uy); if (seen || (kind !== "bolt" && kind !== "spark")) HEARD[kind](S, pan(f)); else S.tap(140, { ms: 500, peak: 0.14, q: 0.5, to: 60, type: "lowpass", wet: 0.6 }); } S.note(N(walk(combo) + 4), { ms: 330, peak: 0.12, wave: "triangle", parts: HARP, pan: pan(f), wet: 0.45 }); }
    function clear(f) { combo++; if (combo > best) best = combo; cleared++; score += Math.round(scoreFor(f.text, combo) * api.weight); strike(f.text[f.text.length - 1], f); const up = Math.min(4, Math.floor(combo / 4)); [0, 2, 4].forEach((s, i) => S.note(N(s + up + 2), { ms: 700, peak: 0.1, wave: "triangle", at: 40 + i * 55, parts: HARP, pan: pan(f), wet: 0.6 })); sc.cleared(f.ux, f.uy, combo); storm.clear(f); gone(f, "is-caught"); hud(); }
    const aim = () => { const f = api.buffer ? storm.live.filter((o) => o.text.startsWith(api.buffer)).sort((a, b) => b.p - a.p)[0] : null; return f && { x: f.ux, y: f.uy, f }; };
    return {
      start: hud,
      resize(w, h) { W = w; H = h; lanes = W < 560 ? 2 : W < 980 ? 3 : 4; fs = Math.round(Math.max(16, Math.min(24, (W / lanes - 30) / (15 * 0.6)))); layer.style.setProperty("--word", fs + "px"); for (const f of storm.live) { if (f.lane >= lanes) f.lane = lanes - 1; place(f); } },
      frame(dt) { storm.step(dt, api.gameMs, Math.min(STORM.MAX_ON_SCREEN, lanes * 2)); if (!over) for (const f of storm.live) place(f); hud(); const load = Math.min(1, 0.22 + loadAt(api.gameMs, api.pace) * 0.24 + storm.live.reduce((n, f) => n + f.p, 0) * 0.13 + (STORM.SHIELDS - storm.shields) * 0.14 - Math.min(0.3, combo * 0.025)); S.set("rain", 0.3 + sc.level * 1.1); S.set("wind", 0.2 + sc.level); sc.frame(dt / 1000, { aim: over ? null : aim(), progress: api.gameMs / STORM.LENGTH_MS, load }); },
      key(ch, buf) { if (!buf && ch === " ") return "ignore"; const next = buf + ch, exact = storm.live.find((f) => f.text === next); if (exact) { clear(exact); paint(""); return "done"; } const f = storm.live.filter((o) => o.text.startsWith(next)).sort((a, b) => b.p - a.p)[0]; if (!f) { combo = 0; hud(); sc.wrong(); return "bad"; } paint(next); strike(ch, f); return "ok"; },
      wrongSound() { S.tap(210, { ms: 110, peak: 0.24, q: 2, to: 130 }); },
      onBuffer: paint, auto() { const a = aim(), f = a ? a.f : storm.live.slice().sort((x, y) => y.p - x.p)[0]; return f ? f.text[a ? api.buffer.length : 0] : null; },
      summary() { return { score, won, rows: [["Cleared", cleared], ["Leaks", leaks], ["Longest combo", best]] }; }, destroy() { layer.remove(); },
    };
  },
  ending(sc, S, { won }) { sc.finish({ won }); S.set("rain", won ? 0 : 1.4, 1.2); S.set("wind", won ? 0 : 1.4, 1.2); if (won) { [0, 2, 4, 5, 7].forEach((s, i) => S.note(MAJ(s + 4), { ms: 1500, peak: 0.12, wave: "triangle", at: 500 + i * 190, parts: HARP, wet: 0.8 })); [0, 700].forEach((a) => S.note(196, { ms: 620, peak: 0.12, wave: "sawtooth", a: 0.06, at: 1900 + a, parts: [[1, 0.4, 1], [1.5, 0.3, 1]], wet: 0.9 })); } else { thunder(S, true, 0.2); [4, 2, 0].forEach((s, i) => S.note(N(s + 1), { ms: 1100, peak: 0.12, wave: "triangle", at: 300 + i * 300, wet: 0.7 })); } },
  sample(sc, won) { sc.way = won ? 0.96 : 0.45; if (!won) sc.leaked(120); },
};
