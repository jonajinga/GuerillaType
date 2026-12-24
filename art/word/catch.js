/* Catch the Word in the orchard. The rules are the site's own
   (games/catch-rules.js) and so is the score; only what is seen and heard is
   new. A word hangs on a tag and its fruit hangs under it, so the fruit is
   what lands. */
import { loadWords, makePicker, typesLetter, firstKey } from "../../src/assets/js/games/words.js";
import { makeRound, multiplier, points, POWER, ROUND_MS, LIVES, catchMost, pacedMost } from "../../src/assets/js/games/catch-rules.js";
import { openOrchard } from "../../src/assets/js/games/word/catch-scene.js";
import { fruitFor, GROUND } from "../../src/assets/js/games/word/orchard.js";
import { scale, walker } from "../../src/assets/js/games/word/sound.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* G major, five notes, on a thing like a thumb piano. */
const N = scale(196, [0, 2, 4, 7, 9]), WOOD = [[1, 1, 1], [2.98, 0.22, 0.35], [5.9, 0.08, 0.16]];
export const orchardGround = { wind: { hz: 420, q: 0.3, peak: 0.05, swell: [0.09, 0.45], sweep: 160 }, leaves: { hz: 3600, q: 0.6, type: "bandpass", peak: 0.012, swell: [0.17, 0.6] }, crickets: { hz: 4700, q: 22, type: "bandpass", peak: 0.05, from: 0, swell: [7.5, 0.5] }, hum: { chord: [98, 146.8], peak: 0.035 } };

export default {
  id: "catch", name: "Catch the Word", lineHint: "Type a falling word", ground: orchardGround, open: openOrchard,
  hud: [{ id: "score", label: "Score" }, { id: "lives", label: "Lives", hearts: true }, { id: "combo", label: "Combo" }],
  async create(api, mode) {
    const { words, lang } = await loadWords("catch"), pick = makePicker(words, { lang }), sc = api.scene, st = sc.st, S = api.voice, walk = walker(11);
    const layer = document.createElement("div"); layer.className = "wd-words"; api.stage.append(layer);
    let W = api.width, H = api.height, fs = 20, target = null, over = false, won = false, score = 0, combo = 0, best = 0, root = 0;
    const round = makeRound({ mode, pace: api.pace, pick, keyOf: firstKey, on: heard, restMs: 450 }), live = () => round.live;
    const PAD = 26, tagH = () => fs * 1.55, fruitR = (w) => (15 + Math.min(9, w.text.length)) * Math.max(1, sc.unit() * 0.9), below = (w) => fruitR(w) * 2.35 * st.S;
    const widthOf = (text) => text.length * 0.6 * fs + PAD;
    const hud = () => { api.hud("score", score.toLocaleString()); api.hud("lives", round.lives, LIVES); api.hud("combo", combo ? combo + (multiplier(combo) > 1 ? ` (${multiplier(combo)}x)` : "") : "0"); };
    function place(w) { const ww = widthOf(w.text), x = 4 + w.xf * Math.max(0, W - ww - 8), y = w.p * (H + (GROUND + 12) * st.S - tagH() - below(w)); w.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; Object.assign(w.f, { x: st.x(x + ww / 2), y: st.y(y + tagH()), r: fruitR(w), aim: w === target }); }
    const draw = (w, n = 0) => { w.el.innerHTML = `<span class="done">${esc(w.text.slice(0, n))}</span><span>${esc(w.text.slice(n))}</span>`; };
    function clearPlace(text) { const ww = widthOf(text), room = Math.max(0, W - ww - 8), near = live().filter((o) => o.el && o.p < 0.34).map((o) => { const ow = widthOf(o.text); return { x: 4 + o.xf * Math.max(0, W - ow - 8), w: ow }; }); let bx = Math.random(), gap = -Infinity; for (let i = 0; i < 24; i++) { const xf = Math.random(), x = 4 + xf * room, q = Math.min(...near.map((o) => Math.max(o.x - (x + ww), x - (o.x + o.w)))); if (q > gap) { gap = q; bx = xf; } if (q >= 8) break; } return bx; }
    const pan = (w) => (w.xf - 0.5) * 1.2;
    function float(w, text) { const f = document.createElement("div"); f.className = "wd-gain"; f.textContent = text; f.style.transform = w.el.style.transform; layer.append(f); setTimeout(() => f.remove(), 800); }
    function gone(w, how) { if (target === w) target = null; w.el.classList.add(how); setTimeout(() => w.el.remove(), api.reduced ? 0 : 320); }
    function heard(what, w) {
      if (what === "spawn") { const el = document.createElement("div"); el.className = "wd-tag" + (w.power ? " wd-tag--" + w.power : ""); w.xf = clearPlace(w.text); w.el = el; w.f = { kind: w.power ? "apple" : fruitFor(w.text.length), power: w.power, seed: Math.random() * 6 }; draw(w); layer.append(el); place(w); S.tap(2600, { ms: 90, peak: 0.03, q: 0.8, pan: pan(w) }); api.say(w.power ? `Bonus word: ${w.text}.` : w.text); }
      else if (what === "pass") { if (target === w) api.setBuffer(""); gone(w, "is-missed"); }
      else if (what === "miss") {
        if (target === w) api.setBuffer(""); combo = 0; sc.missed({ ...w.f }); gone(w, "is-missed"); api.lost(w.text);
        S.tap(130, { ms: 170, peak: 0.5, q: 0.7, to: 60, type: "lowpass", pan: pan(w) }); S.tap(900, { ms: 220, peak: 0.07, q: 0.5, at: 30, to: 400 }); S.note(146.8, { ms: 420, peak: 0.12, wave: "triangle", at: 60, to: 130.8 }); for (const q of [0, 170]) S.tap(1050, { ms: 110, peak: 0.12, q: 5, at: 900 + q, to: 720 });
        api.say(`Missed ${w.text}. ${round.lives} ${round.lives === 1 ? "life" : "lives"} left.`); hud();
      } else if (what === "thaw") layer.classList.remove("is-frozen");
      else if (what === "over") { over = true; hud(); won = w === "won"; for (const o of live()) gone(o, "is-missed"); api.end({ won, title: won ? `You lasted ${ROUND_MS / 1000} seconds` : "Round over" }); }
    }
    function chime(w) { root = (root + [0, 3, 1, 2][combo % 4]) % 5; const up = Math.min(4, Math.floor(combo / 5)); [0, 2, 4].forEach((s, i) => S.note(N(root + s + up), { ms: 620, peak: 0.13, at: i * 38, parts: WOOD, pan: pan(w), wet: 0.5 })); if (w.text.length >= 8) S.note(N(root) / 2, { ms: 900, peak: 0.16, wet: 0.4 }); }
    const thup = () => { S.tap(300, { ms: 90, peak: 0.34, q: 1.2, to: 150 }); S.tap(1700, { ms: 40, peak: 0.05 }); };
    function caught(w) {
      combo++; if (combo > best) best = combo; api.streak(combo); const gain = Math.round(points(w.text, combo) * api.weight); score += gain; chime(w); float(w, "+" + gain);
      const also = round.caught(w); sc.caught({ ...w.f, streak: combo, land: thup }); gone(w, "is-caught");
      if (w.power === "freeze") { layer.classList.add("is-frozen"); [0, 1, 2, 3, 4, 5].forEach((i) => S.note(N(12 + i), { ms: 900, peak: 0.05, at: i * 60, wet: 0.9 })); api.say("Freeze. The words stop for 5 seconds."); }
      else if (w.power === "clear") { S.tap(500, { ms: 900, peak: 0.16, q: 0.5, a: 0.2, to: 2600, wet: 0.6 }); also.forEach((o, i) => { score += Math.round(points(o.text, combo) * POWER.CLEAR_PAYOUT * api.weight); setTimeout(() => sc.caught({ ...o.f, streak: combo, land: thup }), i * 130); gone(o, "is-caught"); }); }
      hud();
    }
    const held = () => (target && live().includes(target) ? target : null), most = () => pacedMost(W) && (api.pace ? pacedMost(W) : catchMost(W));
    const lock = (w) => { target = w; w.el.classList.add("is-target"); };
    const pluck = (w) => { S.note(N(walk(combo) + 5), { ms: 260, peak: 0.13, parts: WOOD, pan: pan(w), wet: 0.35 }); sc.typed(w.f); };
    return {
      start() { hud(); round.start(most()); },
      resize(w, h) { W = w; H = h; fs = Math.round(Math.max(20, Math.min(30, W / 36))); layer.style.setProperty("--word", fs + "px"); for (const o of live()) place(o); },
      frame(dt) { round.step(dt, api.gameMs, most()); sc.evening(Math.min(1, Math.max(0, (api.gameMs / ROUND_MS - 0.12) / 0.8))); S.set("crickets", Math.min(1, api.gameMs / ROUND_MS)); if (!over) for (const w of live()) place(w); sc.frame(dt / 1000, { fruit: over ? [] : live().map((w) => w.f), frozen: round.frozenMs > 0 }); },
      key(ch, buf) {
        if (!buf) { if (ch === " ") return "ignore"; const w = live().find((o) => typesLetter(ch, o.text[0])); if (!w) { combo = 0; hud(); sc.wrong(); return "bad"; } lock(w); if (w.text.length === 1) { caught(w); return "done"; } draw(w, 1); pluck(w); return "ok"; }
        const w = held(); if (!w) return "bad"; if (!typesLetter(ch, w.text[buf.length])) { combo = 0; hud(); sc.wrong(); return "bad"; }
        if (buf.length + 1 === w.text.length) { caught(w); return "done"; } draw(w, buf.length + 1); pluck(w); return "ok";
      },
      wrongSound() { S.tap(240, { ms: 90, peak: 0.22, q: 2, to: 160 }); },
      onBuffer(buf) { const w = held(); if (!w) return; if (!buf) { w.el.classList.remove("is-target"); draw(w); target = null; return; } draw(w, buf.length); },
      auto() { const w = held() || live().slice().sort((a, b) => b.p - a.p)[0]; return w ? w.text[held() ? api.buffer.length : 0] : null; },
      summary() { const c = round.counts; return { score, won, rows: [["Caught", c.caught], ["Missed", c.missed], ["Longest combo", best]] }; },
      destroy() { layer.remove(); },
    };
  },
  /* The end as it looks after a round of this many. */
  ending(sc, S, { won, caught = 0 }) { sc.finish({ won, caught }); if (won) [0, 2, 4, 5, 7, 9].forEach((s, i) => S.note(N(s + 3), { ms: 1100, peak: 0.14, at: 200 + i * 130, parts: WOOD, wet: 0.7 })); else { [4, 2, 0].forEach((s, i) => S.note(N(s), { ms: 900, peak: 0.14, at: 300 + i * 240, wave: "triangle", wet: 0.6 })); for (let i = 0; i < 4; i++) S.tap(1000 - i * 40, { ms: 130, peak: 0.1, q: 5, at: 500 + i * 210, to: 700, pan: i % 2 ? 0.5 : -0.5 }); } },
  sample(sc, won) { sc.fill(won ? 40 : 13); if (!won) for (const x of [-90, 40, 120]) sc.missed({ x, r: 18, kind: "apple" }); },
};
