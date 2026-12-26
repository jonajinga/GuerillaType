/* Eight Oars (plans/new-games.md, board 5): one boat, and a word for each
   rower sized to that rower's own pace, so that every stroke asks the same
   of everyone. A stroke lands when the word is finished, clean, before the
   next catch. The crew and the other boat are run by the page. A trial,
   not site code. */
import { shell, stage, keys, board, sound, hook, typist, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, ridge, stars, leaf, fir, water, plate, still, dark } from "./kit.js";

const WORDS = "at in on up we go oar row dip bow rim tide pull keel wake mist reed bank calm glide swing river blade heron catch steady stroke willow morning current rowlock harbour feather ripples bridges lantern kingfisher waterline riverside moorings together downstream boathouse shoreline starboard footboard sandpiper cormorant headwater afterglow by to it us sun ebb fog net cox ford pool wave slip drift float shore stern coxed reach water light early swans otter length crewed stream rudder paddle meadow willows pulling leaning reaching smoothly balanced daybreak moonlight backwater riverbank overnight undertow quickening riverboats flickering bulrushes waterfowl everybody stretching".split(" ");
const BY = {}; for (const w of new Set(WORDS)) (BY[w.length] ||= []).push(w);
const ui = shell({
  title: "Eight Oars",
  rule: "Each rower has a word. Finish yours before the next catch and your oar lands the stroke. Every word is sized to its rower's own pace.",
  paces: [15, 25, 40, 60, 80, 100, 120, 150], pace: 60,
  more: `<p class="small">Crew: Moss at 25 wpm, Thistle at 60, Pebble at 110. They and the other boat are run by the page.</p>`,
});
const STEADY = 3.2, PUSH = 2.6, PIECE = 10, PIECES = 4, BREAK = 4.6, COURSE = 46, RIVAL = 0.362;
const CREW = [{ name: "Pebble", wpm: 110, band: "#3d6fb0", mark: "diamond" }, { name: "Thistle", wpm: 60, band: "#7a4fa3", mark: "square" }, { name: "You", you: true, band: "#c8452c", mark: "circle" }, { name: "Moss", wpm: 25, band: "#4f8a4a", mark: "triangle" }];
const COX = ["Thistle", "You", "Pebble", "You"];
let S = null, R = rng(5);
const size = (wpm) => clamp(Math.round(((wpm * 5) / 60) * STEADY * 0.5), 2, 14);
function word(n, not) {
  if (n > 10) { const a = Math.ceil((n - 1) / 2), b = n - 1 - a; return pick(a, not) + " " + pick(b, not); }
  return pick(n, not);
}
function pick(n, not) { const l = BY[clamp(n, 2, 10)]; let w; do w = l[Math.floor(R() * l.length)]; while (w === not && l.length > 1); return w; }

function fresh() {
  R = rng(Date.now() & 0xffff);
  S = { pace: ui.pace(), rowers: CREW.map((c, i) => ({ ...c, wpm: c.you ? ui.pace() : c.wpm, t: c.you ? null : typist({ wpm: c.wpm, slip: 0.05, seed: 11 + i * 7 + (Date.now() & 255) }), word: "", typed: 0, done: false, doneAt: 0, endAt: 0, miss: false, last: "" })), piece: 0, stroke: 0, rate: STEADY, phase: "ready", at: 0, period: STEADY, clock: 0, rowed: 0, dist: 0, target: 0, rival: 0, swing: 0, landed: 0, mine: 0, strokes: 0, together: 0, keys: 0, wrong: 0, bad: false, call: "", calls: null, said: "", puddles: [], rivalHome: 0, home: 0, stop: null, shown: 0, lastLanded: -1 };
  S.me = S.rowers.find((r) => r.you); hook.state = "play"; hook.info = S;
  S.stop = sound.ground(98, 1.5, 0.03); S.phase = "break"; S.at = 0; S.breakFor = 2.4; S.said = `${COX[0]} is cox and calls: Steady.`; draw();
}
function catchNow() {
  S.phase = "stroke"; S.at = 0; S.period = S.rate; S.stroke++;
  for (const r of S.rowers) { r.last = r.word; r.word = word(size(r.wpm), r.last); r.typed = 0; r.done = false; r.miss = false; r.endAt = r.you ? 0 : 0.3 + R() * 0.5 + r.t.word(r.word.length) / 1000; }
  S.bad = false; sound.noise({ dur: 0.09, f: 240, q: 1.2, gain: 0.07, type: "lowpass" }); sound.tone(98, { dur: 0.12, gain: 0.06, type: "triangle" }); draw();
}
function endStroke() {
  let n = 0; for (const r of S.rowers) { if (!r.done) r.miss = true; else n++; }
  S.strokes++; if (S.me.done) S.mine++; S.lastLanded = n;
  if (n === S.rowers.length) { S.together++; S.swing = Math.min(5, S.swing + 1); sound.tone(sound.step(2, 196), { dur: 0.5, gain: 0.05 }); sound.tone(sound.step(4, 196), { dur: 0.6, gain: 0.05, at: 0.05 }); } else S.swing = 0;
  S.target += (n / S.rowers.length) * (S.rate === PUSH ? 1.15 : 1) * (1 + 0.04 * S.swing) * 0.33 * STEADY * 1.02;
  if (S.stroke >= PIECE) { S.piece++; S.stroke = 0; if (S.piece < PIECES + 4) return rest(); }
  catchNow();
}
function rest() {
  S.phase = "break"; S.at = 0; S.breakFor = BREAK; const cox = COX[S.piece % COX.length];
  for (const r of S.rowers) { r.word = ""; r.done = false; r.miss = false; }
  if (cox === "You") { S.calls = ["steady", "push"]; S.call = ""; S.callTyped = 0; S.said = "You are cox. Type your call."; }
  else { S.calls = null; S.rate = S.together / Math.max(1, S.strokes) > 0.6 ? PUSH : STEADY; S.said = `${cox} is cox and calls: ${S.rate === PUSH ? "Push" : "Steady"}.`; }
  draw();
}
function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter") ui.go(); return; }
  if (S.phase === "break") {
    if (!S.calls || k.length !== 1) return;
    k = k.toLowerCase();
    if (!S.call) { const c = S.calls.find((w) => w[0] === k); if (!c) return; S.call = c; S.callTyped = 1; }
    else if (S.call[S.callTyped] === k) S.callTyped++; else { S.bad = true; return draw(); }
    S.bad = false; sound.tone(sound.step(S.callTyped, 196), { dur: 0.09, gain: 0.05 });
    if (S.callTyped === S.call.length) { S.rate = S.call === "push" ? PUSH : STEADY; S.said = `You call: ${S.call === "push" ? "Push" : "Steady"}.`; S.calls = null; S.at = Math.max(S.at, S.breakFor - 1.2); }
    return draw();
  }
  const me = S.me; if (me.done || me.miss) return;
  if (k === "Backspace" || k === "Enter") { S.bad = false; return draw(); }
  const want = me.word[me.typed];
  if (k.toLowerCase() === want) {
    S.keys++; S.bad = false; me.typed++; sound.tone(sound.step(me.typed, 196), { dur: 0.09, gain: 0.05 });
    if (me.typed === me.word.length) { me.done = true; me.doneAt = S.at; pull(me, 2); }
  } else { S.keys++; S.wrong++; S.bad = true; sound.tone(92, { dur: 0.14, type: "triangle", gain: 0.09, glide: 0.7 }); }
  draw();
}
function pull(r, i) { sound.noise({ dur: 0.35, f: 700, q: 0.7, gain: r.you ? 0.06 : 0.02, sweep: 0.4 }); S.puddles.push({ x: S.dist, seat: S.rowers.indexOf(r), age: 0 }); }
hook.next = () => {
  if (!S || hook.state !== "play") return "";
  if (S.phase === "break") return S.calls ? (S.call || (S.mine / Math.max(1, S.strokes) > 0.85 ? "push" : "steady")).slice(S.call ? S.callTyped : 0) : "";
  return S.me.done || S.me.miss ? "" : S.me.word.slice(S.me.typed);
};
function tick(dt) {
  if (!S || hook.state !== "play") return;
  S.at += dt;
  if (S.phase === "break") { if (S.at >= S.breakFor) catchNow(); }
  else {
    S.rowed += dt; S.rival = Math.min(COURSE + 3, S.rival + RIVAL * dt);
    for (const r of S.rowers) if (!r.you && !r.done && S.at >= r.endAt && r.endAt < S.period) { r.done = true; r.doneAt = S.at; pull(r); }
    if (!S.rivalHome && S.rival >= COURSE) S.rivalHome = S.rowed;
    if (S.at >= S.period) endStroke();
  }
  S.dist += (S.target - S.dist) * (1 - Math.exp(-dt * 1.3));
  for (const p of S.puddles) p.age += dt; S.puddles = S.puddles.filter((p) => p.age < 5);
  if (S.dist >= COURSE || S.piece >= PIECES + 4) finish();
  else if (Math.floor(S.at * 8) !== S.shown) { S.shown = Math.floor(S.at * 8); hud(); }
}
function finish() {
  hook.state = "end"; if (S.stop) S.stop(); const won = !S.rivalHome, by = Math.abs(S.rival - S.dist) / 1.6;
  [0, 2, 4, 7].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 0.9, gain: 0.06, at: i * 0.09 }));
  ui.line.innerHTML = "";
  const len = by < 0.15 ? "a hand" : by < 0.75 ? "half a length" : `${Math.round(by)} ${Math.round(by) === 1 ? "length" : "lengths"}`;
  ui.finish(`<p class="big">${won ? "Your boat is home first" : "The other boat is home first"}</p>
    <p>By ${len}. You landed ${S.mine} of ${S.strokes} strokes, and all four oars landed together in ${S.together}.</p>
    <p class="small">${S.keys ? Math.round((100 * (S.keys - S.wrong)) / S.keys) : 100}% right. The crew and the other boat are run by the page.</p>`);
}
function hud() { ui.hud.textContent = S.phase === "break" ? `Piece ${Math.min(S.piece + 1, 9)}` : `Stroke ${S.stroke} of ${PIECE}, ${S.rate === PUSH ? "push" : "steady"}`; }
function draw() {
  hud(); const me = S.me;
  if (S.phase === "break") {
    if (S.calls) ui.line.innerHTML = S.calls.map((w) => (w === S.call ? `<span><span class="done">${w.slice(0, S.callTyped)}</span><span class="cur${S.bad ? " bad" : ""}">${w[S.callTyped] || ""}</span>${w.slice(S.callTyped + 1)}</span>` : `<span>${w}</span>`)).join(" &nbsp; ") + `<span class="note">${S.said} Steady is a stroke every ${STEADY} seconds. Push is one every ${PUSH}, and the boat runs farther.</span>`;
    else ui.line.innerHTML = `&nbsp;<span class="note">${S.said}</span>`;
    return;
  }
  const w = me.word, note = S.lastLanded < 0 ? "Finish the word before the bar is full." : `${S.lastLanded} of 4 oars landed the last stroke.`;
  ui.line.innerHTML = (me.done ? `<span class="done">${w}</span>` : `<span class="done">${w.slice(0, me.typed)}</span><span class="cur${S.bad ? " bad" : ""}">${w[me.typed] === " " ? "&nbsp;" : w[me.typed]}</span>${w.slice(me.typed + 1)}`) + `<span class="note">${note}</span>`;
}

/* ---------- The river at first light. */
function paint(c, w, h, t, dt) {
  tick(dt);
  const D = dark(), mv = !still(), wl = h * 0.46, dist = S ? S.dist : 0, unit = Math.max(w, 700) * 0.42, ox = w * 0.5;
  /* Sky: first light in the light theme, the hour before it in the dark. */
  sky(c, w, h, D ? [[0, "#0a1230"], [0.6, "#1c2a55"], [1, "#3a4577"]] : [[0, "#6f8fc4"], [0.45, "#f1c9a8"], [0.8, "#ffd9a0"], [1, "#fff0c9"]], 0, wl);
  if (D) stars(c, w, wl * 0.8, 4, 70, 0.8, mv ? t : 0);
  const sx = w * 0.74, sy = D ? h * 0.12 : wl - h * 0.2, sr = Math.max(12, h * 0.05);
  glow(c, sx, sy, sr * (D ? 5 : 9), D ? "#cdd8ff" : "#fff1c0", D ? 0.25 : 0.75); c.fillStyle = D ? "#eef0e2" : "#fffbe6"; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
  /* Far hills in mist, moving a little as the boat runs. */
  c.save(); c.translate(-((dist * unit * 0.03) % 40), 0);
  ridge(c, w + 80, wl + 2, h * 0.24, 3, D ? "#27335f" : "#a9b6d2", { foot: wl + 2 }); c.restore();
  sky(c, w, h, [[0, alpha(D ? "#3a4577" : "#fff0d8", 0)], [1, alpha(D ? "#4a5688" : "#fff0d8", 0.75)]], wl - h * 0.14, wl);
  c.save(); c.translate(-((dist * unit * 0.07) % 60), 0);
  ridge(c, w + 120, wl + 2, h * 0.13, 8, D ? "#1a2447" : "#7f93a8", { foot: wl + 2, rough: 1 }); c.restore();
  /* The far bank: trees, a boathouse, and a heron. */
  const bank = (px, s) => (((px - dist * unit * s) % (w + 300)) + (w + 300)) % (w + 300) - 150;
  const tr = rng(31); for (let i = 0; i < 22; i++) { const x = bank(tr() * (w + 300), 0.14), sz = h * (0.07 + tr() * 0.07); (i % 4 ? leaf : fir)(c, x, wl + 1, sz, D ? "#111a36" : mix("#42644f", "#6f8f6c", tr()), D ? null : alpha("#ffe2a0", 0.35), D ? "#0c1228" : "#3c3024"); }
  const bx = bank(w * 0.3, 0.14); c.fillStyle = D ? "#1a2038" : "#8a5a44"; c.fillRect(bx, wl - h * 0.06, h * 0.12, h * 0.06); c.fillStyle = D ? "#0f1428" : "#5f3a30"; c.beginPath(); c.moveTo(bx - 4, wl - h * 0.06); c.lineTo(bx + h * 0.06, wl - h * 0.1); c.lineTo(bx + h * 0.12 + 4, wl - h * 0.06); c.fill(); c.fillStyle = D ? "#ffcf7a" : "#2c2a2a"; c.fillRect(bx + h * 0.04, wl - h * 0.04, h * 0.025, h * 0.03); if (D) glow(c, bx + h * 0.052, wl - h * 0.025, h * 0.08, "#ffcf7a", 0.5);
  c.fillStyle = D ? "#0e1530" : "#39513f"; c.fillRect(0, wl - 1, w, 4);
  /* The water, with the light's path on it. */
  water(c, w, wl + 2, h - wl, mv ? t + dist * 2 : dist * 2, D ? "#2b3a6b" : "#f4cfa4", D ? "#0c1430" : "#4f7896", { lx: sx, light: D ? "#dfe6ff" : "#fff3c4", calm: !mv });
  sky(c, w, h, [[0, alpha(D ? "#4a5688" : "#fff3dd", 0.55)], [1, alpha(D ? "#4a5688" : "#fff3dd", 0)]], wl, wl + h * 0.1);
  /* The finish: two posts and a line of pennants across the river. */
  if (S) { const fx = ox + (COURSE - dist) * unit; if (fx < w + 200) { c.strokeStyle = D ? "#d9d2c0" : "#3a2f2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, wl + h * 0.03); c.lineTo(fx, wl - h * 0.1); c.moveTo(fx + h * 0.05, h * 0.97); c.lineTo(fx + h * 0.05, h * 0.52); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx, wl - h * 0.1); c.quadraticCurveTo(fx + h * 0.04, h * 0.4, fx + h * 0.05, h * 0.52); c.stroke(); for (let i = 1; i < 9; i++) { const u = i / 9, px = lerp(fx, fx + h * 0.05, u), py = lerp(wl - h * 0.1, h * 0.52, u) + Math.sin(u * Math.PI) * h * 0.035; c.fillStyle = i % 2 ? "#c8452c" : "#f3ead2"; c.beginPath(); c.moveTo(px - 4, py); c.lineTo(px + 4, py); c.lineTo(px, py + 9 + u * 6); c.fill(); } } }
  /* The other boat, in the far lane. */
  if (S) boat(c, ox + (S.rival - dist) * unit * 0.6 - w * 0.02, wl + h * 0.045, Math.min(w * 0.36, h * 0.5), t, null, D, mv);
  /* Puddles the blades leave, and the wake. */
  const by = h * 0.76, L = Math.min(w * 0.9, h * 1.25), seat = (i) => ox + L * (0.3 - i * 0.2);
  if (S) for (const p of S.puddles) { const x = seat(p.seat) - (dist - p.x) * unit - L * 0.02, a = clamp(1 - p.age / 5) * 0.5; c.strokeStyle = alpha("#ffffff", a); c.lineWidth = 1.5; for (const k of [1, 1.8]) { c.beginPath(); c.ellipse(x, by + L * 0.085, (8 + p.age * 16) * k, (2.5 + p.age * 4) * k, 0, 0, TAU); c.stroke(); } }
  boat(c, ox, by, L, t, S, D, mv);
  /* Reeds near the eye. */
  const rr = rng(77); for (let i = 0; i < 26; i++) { const x = bank(rr() * (w + 300), 1.25), hh = h * (0.1 + rr() * 0.12), sw = mv ? Math.sin(t * 1.2 + i) * 4 : 0; c.strokeStyle = D ? "#070c1c" : "#2f4a36"; c.lineWidth = 2 + rr() * 2; c.beginPath(); c.moveTo(x, h + 4); c.quadraticCurveTo(x + sw * 0.5, h - hh * 0.5, x + sw + (rr() - 0.5) * 14, h - hh); c.stroke(); if (i % 3 === 0) { c.fillStyle = D ? "#0b1020" : "#5a3f2a"; c.beginPath(); c.ellipse(x + sw, h - hh, 3, 9, 0, 0, TAU); c.fill(); } }
  /* The bar of the stroke: from catch to catch. It is the beat, seen. */
  if (S && hook.state === "play") {
    const bw = Math.min(w * 0.7, 420), bx0 = (w - bw) / 2, by0 = 14, u = S.phase === "stroke" ? clamp(S.at / S.period) : 0;
    c.fillStyle = alpha("#fbf7ee", 0.92); c.beginPath(); c.roundRect(bx0 - 4, by0 - 4, bw + 8, 16, 8); c.fill();
    c.fillStyle = "#14161a"; c.beginPath(); c.roundRect(bx0, by0, Math.max(8, bw * u), 8, 4); c.fill();
    c.fillRect(bx0 + bw - 2, by0 - 3, 2, 14);
    if (S.swing > 0) for (let i = 0; i < S.swing; i++) { c.fillStyle = alpha("#fbf7ee", 0.92); c.beginPath(); c.arc(bx0 + 8 + i * 16, by0 + 28, 6, 0, TAU); c.fill(); c.fillStyle = "#14161a"; c.beginPath(); c.arc(bx0 + 8 + i * 16, by0 + 28, 3, 0, TAU); c.fill(); }
  }
}
/* A long boat, bow to the right. With S it is ours: four rowers and the cox,
   each oar where its rower's word is. */
function boat(c, x, y, L, t, S, D, mv) {
  const n = 4, bob = mv ? Math.sin(t * 1.6 + (S ? 0 : 2)) * L * 0.004 : 0, hh = L * 0.045, wood = S ? (D ? "#3a2c26" : "#6b4630") : D ? "#1d2440" : "#4d5d73";
  y += bob;
  c.fillStyle = alpha("#000000", 0.18); c.beginPath(); c.ellipse(x, y + hh * 1.5, L * 0.5, hh * 0.7, 0, 0, TAU); c.fill();
  c.fillStyle = wood; c.beginPath(); c.moveTo(x - L * 0.5, y); c.quadraticCurveTo(x - L * 0.46, y + hh * 1.5, x - L * 0.3, y + hh * 1.5); c.lineTo(x + L * 0.34, y + hh * 1.5); c.quadraticCurveTo(x + L * 0.48, y + hh * 1.3, x + L * 0.54, y - hh * 0.3); c.closePath(); c.fill();
  c.fillStyle = S ? "#e9dcc0" : D ? "#56608a" : "#c9d2dd"; c.fillRect(x - L * 0.495, y, L * 1.02, Math.max(2, hh * 0.22));
  if (S && D) { glow(c, x + L * 0.5, y - hh * 1.4, L * 0.12, "#ffcf7a", 0.6); c.fillStyle = "#ffd98a"; c.fillRect(x + L * 0.495, y - hh * 1.8, hh * 0.5, hh * 0.8); c.fillStyle = "#3a2c26"; c.fillRect(x + L * 0.51, y - hh * 1.1, 2, hh * 1.1); }
  const rows = S ? S.rowers : null, s = L * 0.125, ink = S ? (D ? "#0d0f16" : "#23262d") : D ? "#141a33" : "#56647e", fur = S ? (D ? "#1c2030" : "#3a3f4a") : ink, oar = S ? "#e9dcc0" : D ? "#56608a" : "#c9d2dd";
  for (let i = n - 1; i >= 0; i--) {
    const r = rows ? rows[i] : null, sx = x + L * (0.3 - i * 0.2);
    let u, out;   // u: how far through the pull; out: the blade is clear of the water
    if (r && S.phase === "stroke") { u = r.you ? r.typed / Math.max(1, r.word.length) : clamp((S.at - 0.3) / Math.max(0.2, r.endAt - 0.3)); if (r.done) { const back = clamp((S.at - r.doneAt) / Math.max(0.3, S.period - r.doneAt)); u = 1 - ease(back); out = true; } else out = false; if (r.miss) { u = 0.5; out = false; } }
    else if (r) { u = 0; out = true; } else { const ph = (t * 0.33 + 0.2) % 1; u = ph < 0.5 ? ph * 2 : 2 - ph * 2; out = ph >= 0.5; }
    rower(c, sx, y, s, u, out, { ink, fur, oar, band: r ? r.band : S ? "#c8452c" : ink, blade: r && r.you ? "#c8452c" : oar, splash: !!(r && !out && S.phase === "stroke" && !r.miss && mv), water: y + hh * 1.9 });
    if (r && r.you) { const ty = y - s * 1.5; c.fillStyle = "#fbf7ee"; c.beginPath(); c.roundRect(sx - 19, ty, 38, 18, 5); c.fill(); c.fillStyle = "#14161a"; c.font = "700 12px ui-monospace, Menlo, monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("You", sx, ty + 9.5); c.beginPath(); c.moveTo(sx - 5, ty + 18); c.lineTo(sx + 5, ty + 18); c.lineTo(sx, ty + 24); c.fill(); }
    else if (r && L > 620 && r.word && S.phase === "stroke") plate(c, sx, y - s * 1.42, r.word, { done: r.done ? r.word.length : Math.floor(r.word.length * clamp(u)), size: 12, pad: 5 });
  }
  /* The cox, at the stern, facing the crew. */
  const cx = x - L * 0.44, cy = y + hh * 0.1, cs = s * 0.8;
  c.fillStyle = ink; c.beginPath(); c.ellipse(cx, cy - cs * 0.3, cs * 0.24, cs * 0.34, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(cx + cs * 0.06, cy - cs * 0.74, cs * 0.17, 0, TAU); c.fill();
  c.fillStyle = S ? "#e0b23a" : ink; c.fillRect(cx - cs * 0.12, cy - cs * 0.86, cs * 0.36, cs * 0.07);
  c.fillStyle = fur; c.beginPath(); c.ellipse(cx + cs * 0.16, cy - cs * 0.7, cs * 0.08, cs * 0.06, 0, 0, TAU); c.fill();
}
/* A rower, facing the stern (left), from the catch (u = 0, reaching) to the
   finish (u = 1, leaning back), with the oar through the rowlock. */
function rower(c, sx, y, s, u, out, k) {
  const a = lerp(-0.5, 0.32, u), hipX = sx + s * 0.1, hipY = y - s * 0.02, dx = Math.sin(a), dy = -Math.cos(a);
  const shX = hipX + dx * s * 0.52, shY = hipY + dy * s * 0.52, hdX = hipX + dx * s * 0.78 - s * 0.03, hdY = hipY + dy * s * 0.78;
  const th = lerp(0.72, -0.72, u), px = sx - s * 0.32, py = y - s * 0.02, hl = s * 0.5, len = s * 1.55;
  const hx = px - Math.sin(th) * hl, hy = py - Math.cos(th) * hl * 0.8, bx = px + Math.sin(th) * len, by = out ? py + Math.cos(th) * len * 0.5 : Math.max(py + Math.cos(th) * len * 0.75, k.water - s * 0.1);
  /* legs, braced toward the stern */
  c.strokeStyle = k.ink; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = s * 0.16; c.beginPath(); c.moveTo(hipX, hipY - s * 0.06); c.lineTo(hipX - s * (0.3 - u * 0.06), hipY - s * (0.2 - u * 0.1)); c.lineTo(hipX - s * 0.52, hipY - s * 0.04); c.stroke();
  /* torso */
  c.lineWidth = s * 0.36; c.beginPath(); c.moveTo(hipX, hipY - s * 0.1); c.lineTo(shX, shY + s * 0.08); c.stroke();
  /* the oar: shaft, then the blade */
  c.strokeStyle = k.oar; c.lineWidth = Math.max(2, s * 0.055); c.beginPath(); c.moveTo(hx, hy); c.lineTo(bx, by); c.stroke();
  c.fillStyle = k.blade; c.save(); c.translate(bx, by); c.rotate(-th * 0.9); c.beginPath(); c.ellipse(0, s * 0.1, s * (out ? 0.035 : 0.075), s * 0.2, 0, 0, TAU); c.fill(); c.restore();
  if (k.splash) { c.fillStyle = alpha("#ffffff", 0.55); c.beginPath(); c.ellipse(bx, k.water, s * 0.24, s * 0.05, 0, 0, TAU); c.fill(); }
  /* arms to the handle */
  c.strokeStyle = k.ink; c.lineWidth = s * 0.13; const ex = (shX + hx) / 2 + s * 0.02, ey = (shY + hy) / 2 + s * (0.1 + u * 0.12); c.beginPath(); c.moveTo(shX, shY + s * 0.04); c.quadraticCurveTo(ex, ey, hx, hy); c.stroke();
  /* head: brow, muzzle, an eye, and the bandana with its tail */
  c.fillStyle = k.ink; c.beginPath(); c.arc(hdX, hdY, s * 0.2, 0, TAU); c.fill();
  c.fillStyle = k.fur; c.beginPath(); c.ellipse(hdX - s * 0.13, hdY + s * 0.05, s * 0.11, s * 0.09, 0, 0, TAU); c.fill();
  c.fillStyle = "#efe8d8"; c.beginPath(); c.arc(hdX - s * 0.09, hdY - s * 0.03, s * 0.028, 0, TAU); c.fill();
  c.fillStyle = k.band; c.save(); c.translate(hdX, hdY); c.rotate(a * 0.5); c.fillRect(-s * 0.21, -s * 0.15, s * 0.42, s * 0.085); c.beginPath(); c.moveTo(s * 0.2, -s * 0.14); c.lineTo(s * 0.42, -s * 0.2 + Math.sin(u * 3) * s * 0.04); c.lineTo(s * 0.4, -s * 0.06); c.lineTo(s * 0.2, -s * 0.07); c.fill(); c.restore();
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey, { enter: false });
ui.onStart(fresh);
