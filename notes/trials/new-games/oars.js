/* Eight Oars (plans/new-games.md, board 5): one boat, and a word for each
   rower sized to that rower's own pace, so that every stroke asks the same
   of everyone. A stroke lands when the word is finished, clean, before the
   next catch. The crew and the other boat are run by the page. A trial,
   not site code. */
import { shell, stage, keys, board, sound, hook, typist, rng, clamp, lerp, ease, TAU, mix, alpha, sky, glow, stars, plate, still, dark } from "./kit.js";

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

/* ---------- The river at first light.
   The sky, the hills, and the far bank are painted once and slide by, each
   at its own pace; the water, the boats, and the mist are painted as they
   move. All of it is lit from the right: by the sun just up, or by the moon
   in the hour before it. */
const MORN = {
  sky: [[0, "#6f9ccb"], [0.32, "#a9c4d6"], [0.58, "#f3d6b8"], [0.8, "#ffd59a"], [1, "#ffe9bf"]], cloud: "#d9a9a0", cloudLit: "#fff0cf",
  far: "#a3b3cf", farLit: "#e6cfc4", mid: "#8aa1b4", midLit: "#c3bfae", low: "#7f9c96", mist: "#ffe9c9", wood: "#7f9a86", woodHi: "#a3b48c",
  leafLo: "#3a5c4a", leaf: "#5a8055", leafHi: "#b4bd68", bark: "#4e3b2e", cream: "#efe6d0", grass: "#8aa05a", grassLo: "#4c6a48",
  wall: "#ecd9b6", wallLo: "#bfa285", roof: "#a9583f", roofLo: "#7d3f35", timber: "#8b5b42", timberLo: "#5e3a30", stone: "#cbbfa8", stoneLo: "#978c80", pane: "#5f6f78", cow: "#8a4f34",
  water: [[0, "#fbdcae"], [0.16, "#dcc9b4"], [0.45, "#87a9b2"], [1, "#2f5f78"]], glint: "#ffffff", path: "#fff2c0", reed: ["#24402f", "#3f6440", "#8c9a4e"], tail: "#6b4427",
};
const EVE = {
  sky: [[0, "#070d26"], [0.45, "#152452"], [0.78, "#35467e"], [0.93, "#6d73a0"], [1, "#a08fa6"]], cloud: "#1b2856", cloudLit: "#55659c",
  far: "#36457c", farLit: "#5667a0", mid: "#25336a", midLit: "#3c4b84", low: "#1c2958", mist: "#8791c0", wood: "#1a264f", woodHi: "#243262",
  leafLo: "#0a1129", leaf: "#121c3d", leafHi: "#2c3a68", bark: "#080d20", cream: "#7580a8", grass: "#1d2950", grassLo: "#0e1632",
  wall: "#2c376a", wallLo: "#1b2450", roof: "#161f45", roofLo: "#0f1735", timber: "#1f2850", timberLo: "#121938", stone: "#333f72", stoneLo: "#1f2952", pane: "#ffcf7a", cow: "#0c1330",
  water: [[0, "#7b7ea6"], [0.14, "#48568c"], [0.45, "#22326a"], [1, "#0b1433"]], glint: "#cdd8ff", path: "#e6ecff", reed: ["#050917", "#0a1127", "#1a2548"], tail: "#0d1226",
};
const kept = {};
/* A picture painted once, and again when its key changes. */
function once(name, key, W, H, fn) {
  const k = Math.min(2, devicePixelRatio || 1), full = `${key}|${W}|${H}|${k}`; let o = kept[name];
  if (!o || o.key !== full) { const el = document.createElement("canvas"); el.width = Math.ceil(W * k); el.height = Math.ceil(H * k); const g = el.getContext("2d"); g.scale(k, k); fn(g); o = kept[name] = { key: full, el, g, k, W, H }; }
  return o;
}
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const disc = (c, k, x, y, rx, ry = rx, a = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const box = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
const smooth = (seed) => { const r = rng(seed), v = Array.from({ length: 256 }, r); return (x) => { const i = Math.floor(x), f = ease(x - i); return lerp(v[i & 255], v[(i + 1) & 255], f); }; };

/* A range of hills: a crest, the faces toward the light at the right, and
   mist at its foot. */
function range(c, W, base, amp, seed, wide, k, lit, mist, sharp) {
  const n = smooth(seed), pts = [];
  for (let x = 0; x <= W + 4; x += 4) { let y = 0, a = 1, f = 1 / wide; for (let o = 0; o < 4; o++) { const v = n(x * f + o * 40); y += a * (o < sharp ? 1 - Math.abs(v * 2 - 1) : v); a *= 0.4; f *= 2.3; } pts.push([x, base - amp * (y / 1.55)]); }
  const g = c.createLinearGradient(0, base - amp, 0, base); g.addColorStop(0, k); g.addColorStop(0.5, mix(k, mist, 0.2)); g.addColorStop(1, mix(k, mist, 0.75));
  c.fillStyle = g; c.beginPath(); c.moveTo(0, base); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(W + 4, base); c.fill();
  const g2 = c.createLinearGradient(0, base - amp, 0, base - amp * 0.2); g2.addColorStop(0, alpha(lit, 0.85)); g2.addColorStop(1, alpha(lit, 0)); const r = rng(seed + 3);
  for (let i = 3; i < pts.length - 3; i++) {
    const [px, py] = pts[i]; if (!(py < pts[i - 1][1] && py <= pts[i + 1][1] && py < pts[i - 3][1] && py < pts[i + 3][1])) continue;
    const face = [[px, py]]; let j = i; while (pts[j + 1] && pts[j + 1][1] >= pts[j][1] - 0.5) { j++; face.push(pts[j]); }
    const [ex, ey] = pts[j], foot = Math.min(base, ey + amp * 0.3); face.push([lerp(px, ex, 0.75), foot]);
    for (const u of [0.75, 0.5, 0.28, 0.12]) face.push([px + (ex - px) * (0.05 + r() * 0.36) * (u + 0.2), lerp(py, foot, u)]);
    c.fillStyle = g2; c.beginPath(); face.forEach(([x, y], q) => (q ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  }
}
function cloud(c, x, y, l, t, k, lit, seed) {
  const r = rng(seed); for (let i = 0; i < 7; i++) { const u = r() - 0.5, ll = l * (0.35 + r() * 0.4) * (1 - Math.abs(u)), yy = y + (r() - 0.5) * t * 1.7, xx = x + u * l; for (const [kk, dy, a] of [[lit, t * 0.2, 0.5], [k, 0, 0.4]]) { c.fillStyle = alpha(kk, a); c.beginPath(); c.moveTo(xx - ll, yy + dy); c.bezierCurveTo(xx - ll * 0.4, yy + dy - t * 0.7, xx + ll * 0.3, yy + dy - t * 0.8, xx + ll, yy + dy); c.bezierCurveTo(xx + ll * 0.3, yy + dy + t * 0.28, xx - ll * 0.4, yy + dy + t * 0.3, xx - ll, yy + dy); c.fill(); } }
}
const lightAt = (w, h, wl, D) => (D ? [w * 0.76, h * 0.2, Math.max(11, h * 0.034)] : [w * 0.74, wl - h * 0.17, Math.max(13, h * 0.042)]);
function heaven(c, w, h, wl, D, P) {
  sky(c, w, h, P.sky, 0, wl + 1); const [sx, sy, sr] = lightAt(w, h, wl, D);
  if (D) { stars(c, w, wl * 0.72, 4, 130, 0.9); c.save(); c.translate(w * 0.24, wl); c.scale(2.2, 1); glow(c, 0, 0, h * 0.27, "#ffc7a4", 0.72); c.restore(); }
  glow(c, sx, sy, sr * (D ? 5 : 11), D ? "#cdd8ff" : "#fff3c8", D ? 0.32 : 0.8); if (!D) glow(c, sx, sy, sr * 3, "#ffffff", 0.7);
  for (const [u, v, l, t, s] of [[0.14, 0.42, 0.34, 0.05, 1], [0.92, 0.3, 0.34, 0.05, 2], [0.5, 0.56, 0.3, 0.036, 3], [0.36, 0.22, 0.24, 0.04, 5], [0.7, 0.66, 0.24, 0.026, 9]]) cloud(c, u * w, v * wl, Math.max(w, h) * l * 0.62, wl * t * 1.5, P.cloud, P.cloudLit, s * 7);
  disc(c, D ? "#f4f1e2" : "#fffdf0", sx, sy, sr); if (D) for (const [a, b, q] of [[-0.3, -0.2, 0.24], [0.25, 0.3, 0.18], [0.1, -0.45, 0.13], [-0.35, 0.4, 0.12]]) disc(c, alpha("#c9cbd0", 0.6), sx + a * sr, sy + b * sr, q * sr);
}

/* ---------- The far bank, one unit to the height of the stage. */
const clump = (c, k, x, y, r, seed) => { const q = rng(seed); c.fillStyle = k; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + q(), d = r * 0.66, s = r * (0.36 + q() * 0.14), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.86; c.moveTo(px + s, py); c.arc(px, py, s, 0, TAU); } c.moveTo(x + r * 0.7, y); c.arc(x, y, r * 0.7, 0, TAU); c.fill(); };
const crown = (c, K, list, seed) => { list.forEach(([x, y, r], i) => clump(c, K.leafLo, x, y + r * 0.12, r * 1.06, seed + i)); list.forEach(([x, y, r], i) => clump(c, K.leaf, x + r * 0.08, y - r * 0.06, r * 0.86, seed + 20 + i)); list.forEach(([x, y, r], i) => clump(c, mix(K.leaf, K.leafHi, 0.55), x + r * 0.26, y - r * 0.14, r * 0.52, seed + 40 + i)); list.forEach(([x, y, r], i) => clump(c, K.leafHi, x + r * 0.44, y - r * 0.16, r * 0.27, seed + 60 + i)); };
const TREE = {
  oak(c, K, q) { poly(c, K.bark, [[-0.06, 0], [-0.025, -0.5], [0.03, -0.5], [0.06, 0]]); crown(c, K, [[-0.3, -0.5, 0.17], [0.31, -0.48, 0.16], [-0.2, -0.7, 0.18], [0.2, -0.68, 0.18], [0, -0.53, 0.19], [0, -0.82, 0.165]], q); },
  poplar(c, K, q) { poly(c, K.bark, [[-0.025, 0], [-0.012, -0.3], [0.012, -0.3], [0.025, 0]]); crown(c, K, [[0, -0.22, 0.08], [-0.03, -0.34, 0.1], [0.03, -0.47, 0.105], [-0.02, -0.6, 0.1], [0.015, -0.74, 0.085], [0, -0.86, 0.065], [0, -0.94, 0.04]], q); },
  bush(c, K, q) { crown(c, K, [[-0.55, -0.26, 0.3], [0.55, -0.25, 0.28], [-0.12, -0.42, 0.4], [0.28, -0.4, 0.34]], q); },
  fir(c, K, q) { const r = rng(q); box(c, K.bark, -0.02, -0.2, 0.04, 0.2); for (let i = 0; i < 9; i++) { const u = i / 8, y = -0.1 - u * 0.76, ww = 0.27 * Math.pow(1 - u, 0.8) + 0.03, tall = 0.18 - u * 0.05; for (const [k, a, b] of [[K.leafLo, -1, 1], [K.leaf, -0.3, 1], [K.leafHi, 0.45, 1]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, y - tall); for (let j = 4; j >= 0; j--) { const v = lerp(a, b, j / 4); c.lineTo(v * ww, y + Math.abs(v) * 0.035 + (r() - 0.5) * 0.02); if (j) c.lineTo((v - (b - a) / 8) * ww, y - 0.03); } c.closePath(); c.fill(); } } },
  /* A willow: a leaning trunk, and boughs that fall to the water. */
  willow(c, K, q) { const r = rng(q); c.fillStyle = K.bark; c.beginPath(); c.moveTo(-0.07, 0); c.quadraticCurveTo(-0.05, -0.3, -0.09, -0.6); c.lineTo(0.05, -0.6); c.quadraticCurveTo(0, -0.3, 0.06, 0); c.fill(); crown(c, K, [[-0.26, -0.72, 0.17], [0.24, -0.74, 0.17], [0, -0.84, 0.2]], q); c.lineCap = "round";
    for (const [k, n, lw] of [[K.leafLo, 34, 0.05], [K.leaf, 40, 0.032], [mix(K.leaf, K.leafHi, 0.6), 26, 0.02], [K.leafHi, 16, 0.014]]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < n; i++) { let u = r() * 2 - 1; if (k === K.leafHi) u = u * 0.5 + 0.5; const x0 = u * 0.3, y0 = -0.95 + u * u * 0.16 + r() * 0.12, x1 = u * 0.54 + (r() - 0.5) * 0.05, y1 = -0.03 - r() * 0.3 - (1 - Math.abs(u)) * 0.16; c.moveTo(x0, y0); c.bezierCurveTo(lerp(x0, x1, 0.8), y0 - 0.02, x1, y0 + 0.16, x1, y1); } c.stroke(); } },
};
const MILL = 3.42;
function farBank(c, B, h, H, D, P) {
  const r = rng(31), at = (u, s, f, fl = 1) => { for (const o of [-B, 0, B]) { const x = u * h + o; if (x < -s * 1.5 || x > B + s * 1.5) continue; c.save(); c.translate(x, H); c.scale(s * fl, s); f(c); c.restore(); } }, tree = (k, u, s, q, K = P) => at(u, s * h, (g) => TREE[k](g, K, q)), U = B / h;
  const soft = { ...P, leafLo: mix(P.wood, P.leafLo, 0.15), leaf: P.wood, leafHi: P.woodHi, bark: mix(P.wood, P.bark, 0.4) };
  /* Woods behind, pale in the mist. */
  for (let i = 0; i < U * 24; i++) { const u = r() * U, a = (u / U) * TAU, q = 0.5 + 0.3 * Math.sin(a * 3 + 1) + 0.2 * Math.sin(a * 7), s = 0.035 + 0.075 * q * (0.7 + r() * 0.5); tree(r() < 0.25 ? "fir" : r() < 0.15 ? "poplar" : "oak", u, s, 100 + i, soft); }
  const mg = c.createLinearGradient(0, H - h * 0.09, 0, H); mg.addColorStop(0, alpha(P.mist, 0)); mg.addColorStop(1, alpha(P.mist, D ? 0.3 : 0.6)); c.fillStyle = mg; c.fillRect(0, H - h * 0.09, B, h * 0.09);
  /* The bank itself. */
  c.fillStyle = P.grassLo; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU; c.lineTo((i / 120) * B, H - h * (0.013 + 0.004 * Math.sin(a * 5) + 0.002 * Math.sin(a * 17))); } c.lineTo(B, H); c.fill(); c.strokeStyle = P.grass; c.lineWidth = h * 0.005; c.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU; c.lineTo((i / 120) * B, H - h * (0.013 + 0.004 * Math.sin(a * 5) + 0.002 * Math.sin(a * 17))); } c.stroke();
  const pane = (g, x, y, ww, hh) => { if (D) glow(g, x + ww / 2, y + hh / 2, ww * 2.6, "#ffcf7a", 0.4); box(g, P.pane, x, y, ww, hh); };
  const house = (u, s, fl = 1) => at(u, s * h, (g) => { poly(g, P.roofLo, [[0.2, -0.85], [0.3, -0.85], [0.3, -1.12], [0.2, -1.12]]); box(g, P.wallLo, -0.6, -0.5, 1, 0.5); box(g, P.wall, 0.3, -0.5, 0.36, 0.5); poly(g, P.wall, [[0.3, -0.5], [0.48, -0.92], [0.66, -0.5]]); poly(g, P.roof, [[-0.68, -0.48], [-0.5, -0.95], [0.48, -0.95], [0.3, -0.48]]); poly(g, alpha("#ffffff", 0.12), [[-0.52, -0.9], [-0.5, -0.95], [0.48, -0.95], [0.46, -0.9]]); for (const x of [-0.45, -0.18, 0.08]) pane(g, x, -0.36, 0.11, 0.16); pane(g, 0.43, -0.4, 0.1, 0.16); }, fl);
  tree("poplar", 0.1, 0.17, 3); tree("oak", 0.2, 0.13, 4); tree("willow", 0.42, 0.17, 5); tree("bush", 0.56, 0.035, 6);
  /* The boathouse: its doors, its slip, its balcony, and a flag. */
  tree("oak", 0.72, 0.16, 7); tree("fir", 1.04, 0.16, 71);
  at(0.88, h * 0.115, (g) => {
    box(g, P.timberLo, -0.9, -0.62, 1.1, 0.62); box(g, P.timber, 0.2, -0.62, 0.72, 0.62); poly(g, P.timber, [[0.2, -0.6], [0.56, -1.06], [0.92, -0.6]]); poly(g, P.roof, [[-1, -0.58], [-0.78, -1.1], [0.56, -1.1], [0.14, -0.58]]); poly(g, P.roofLo, [[0.56, -1.1], [0.98, -0.58], [0.9, -0.55], [0.55, -1]]); for (let i = 1; i < 6; i++) box(g, alpha("#000000", 0.1), -0.98 + i * 0.04, -0.58 - i * 0.087, 1.13, 0.012);
    for (const x of [-0.8, -0.44, -0.08]) { box(g, D ? "#0b1024" : "#3a2620", x, -0.42, 0.28, 0.42); g.strokeStyle = P.cream; g.lineWidth = 0.022; g.strokeRect(x, -0.42, 0.28, 0.42); box(g, D ? "#56608a" : "#c98a56", x + 0.03, -0.3, 0.22, 0.03); box(g, D ? "#56608a" : "#c98a56", x + 0.03, -0.18, 0.22, 0.03); }
    pane(g, 0.42, -0.44, 0.28, 0.16); box(g, P.timberLo, 0.555, -0.44, 0.02, 0.16); pane(g, 0.49, -0.8, 0.14, 0.12); box(g, P.cream, 0.2, -0.56, 0.74, 0.03); poly(g, P.stoneLo, [[-0.86, 0], [0.24, 0], [0.34, 0.12], [-1, 0.12]]);
    box(g, P.cream, -0.52, -1.5, 0.022, 0.42); poly(g, D ? "#6b3448" : "#c8452c", [[-0.5, -1.5], [-0.18, -1.44], [-0.5, -1.36]]); });
  tree("bush", 1.12, 0.03, 8); tree("willow", 1.24, 0.14, 9);
  /* The village and its church. */
  house(1.42, 0.05); tree("oak", 1.52, 0.11, 10); house(1.6, 0.045, -1); tree("fir", 1.9, 0.13, 12); tree("oak", 1.83, 0.12, 13);
  at(1.73, h * 0.115, (g) => { box(g, P.stoneLo, -0.75, -0.42, 0.8, 0.42); poly(g, P.roofLo, [[-0.82, -0.4], [-0.66, -0.78], [0.02, -0.78], [0.02, -0.4]]); for (const x of [-0.62, -0.4, -0.18]) { g.fillStyle = P.pane; g.beginPath(); g.moveTo(x, -0.08); g.lineTo(x, -0.24); g.quadraticCurveTo(x + 0.045, -0.34, x + 0.09, -0.24); g.lineTo(x + 0.09, -0.08); g.fill(); } box(g, P.stoneLo, 0, -1.1, 0.16, 1.1); box(g, P.stone, 0.14, -1.1, 0.22, 1.1); poly(g, P.roofLo, [[-0.03, -1.08], [0.18, -1.92], [0.18, -1.08]]); poly(g, P.roof, [[0.18, -1.08], [0.18, -1.92], [0.39, -1.08]]); box(g, P.stoneLo, -0.02, -1.12, 0.4, 0.04); if (D) glow(g, 0.25, -0.88, 0.2, "#ffcf7a", 0.4); disc(g, D ? "#ffe3a3" : "#fbf3df", 0.25, -0.88, 0.07); box(g, P.roofLo, 0.243, -0.93, 0.014, 0.055); box(g, P.roofLo, 0.21, -0.885, 0.045, 0.013); });
  house(1.99, 0.052, -1); tree("bush", 2.09, 0.03, 14); for (let i = 0; i < 6; i++) tree("poplar", 2.2 + i * 0.062, 0.15 + (i % 3) * 0.016, 15 + i);
  /* A meadow, and cattle come down to drink. */
  for (const [u, s, fl] of [[2.68, 0.034, 1], [2.78, 0.036, -1], [2.9, 0.032, 1]]) at(u, h * s, (g) => { const k = P.cow; for (const x of [-0.42, -0.26, 0.22, 0.38]) box(g, mix(k, "#000000", 0.25), x, -0.45, 0.09, 0.45); g.fillStyle = k; g.beginPath(); g.roundRect(-0.5, -0.95, 1, 0.56, 0.16); g.fill(); disc(g, P.cream, -0.12, -0.74, 0.17, 0.13); poly(g, k, [[0.38, -0.92], [0.62, -0.66], [0.66, -0.28], [0.84, -0.2], [0.86, -0.38], [0.7, -0.78], [0.56, -0.95]]); disc(g, P.cream, 0.82, -0.25, 0.07, 0.06); g.strokeStyle = k; g.lineWidth = 0.04; g.beginPath(); g.moveTo(-0.49, -0.86); g.quadraticCurveTo(-0.62, -0.7, -0.57, -0.36); g.stroke(); }, fl);
  tree("oak", 3.06, 0.17, 25); tree("bush", 3.17, 0.034, 26); tree("poplar", 3.62, 0.17, 27);
  /* The mill; its wheel is painted as it turns. */
  at(MILL, h * 0.12, (g) => { box(g, P.stoneLo, -0.05, -0.95, 0.6, 0.95); box(g, P.stone, 0.5, -0.95, 0.4, 0.95); poly(g, P.stone, [[0.5, -0.94], [0.7, -1.3], [0.9, -0.94]]); poly(g, P.roof, [[-0.13, -0.92], [0.05, -1.34], [0.7, -1.34], [0.48, -0.92]]); for (let i = 0; i < 14; i++) box(g, alpha("#000000", 0.1), -0.03 + r() * 0.8, -0.9 + r() * 0.85, 0.1, 0.04); pane(g, 0.12, -0.72, 0.13, 0.17); pane(g, 0.34, -0.72, 0.13, 0.17); pane(g, 0.63, -0.76, 0.12, 0.17); box(g, P.timberLo, 0.6, -0.36, 0.18, 0.36); box(g, P.timberLo, -0.9, -0.62, 0.62, 0.05); box(g, P.timberLo, -0.86, -0.6, 0.05, 0.6); });
  tree("willow", 3.78, 0.16, 28); tree("fir", 3.97, 0.14, 29); tree("oak", 4.06, 0.12, 30);
  /* A heron in the shallows. */
  at(4.2, h * 0.042, (g) => { const k = D ? "#7c88b4" : "#7f8fa6"; g.strokeStyle = D ? "#0a1129" : "#4e4a48"; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0.02, 0); g.moveTo(0.08, -0.5); g.lineTo(0.09, 0); g.stroke(); disc(g, k, 0, -0.6, 0.26, 0.13, -0.35); g.strokeStyle = D ? "#a5b0d6" : "#dfe3e6"; g.lineWidth = 0.075; g.lineCap = "round"; g.beginPath(); g.moveTo(0.18, -0.68); g.bezierCurveTo(0.42, -0.82, 0.12, -1, 0.26, -1.12); g.stroke(); poly(g, "#d9a441", [[0.29, -1.16], [0.62, -1.08], [0.29, -1.07]]); g.strokeStyle = "#1d2436"; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0.3, -1.16); g.lineTo(0.06, -1.1); g.stroke(); });
  tree("bush", 4.36, 0.032, 32); tree("oak", 4.5, 0.17, 33); tree("fir", 4.66, 0.17, 34); tree("fir", 4.74, 0.13, 35); tree("willow", 4.94, 0.15, 36); for (let u = 5.25; u < U - 0.1; u += 0.17) tree(["oak", "willow", "poplar"][Math.floor(r() * 3)], u, 0.12 + r() * 0.05, Math.floor(u * 90));
  /* Reeds at the edge. */
  for (let i = 0; i < U * 60; i++) { const x = r() * B, s = h * (0.008 + r() * 0.014); if (Math.sin((x / B) * TAU * 6) < -0.2) continue; c.strokeStyle = r() < 0.5 ? P.leafLo : P.leaf; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, H); c.lineTo(x + (r() - 0.5) * s * 0.5, H - s); c.stroke(); }
}
/* A picture turned over in the water, in strips that slide with the ripples. */
function mirror(c, o, dx, base, wy, tall, squash, a, amp, t) {
  const n = Math.ceil(tall / 4), sh = tall / n; for (let i = 0; i < n; i++) { const y0 = base - (i + 1) * sh, u = i / n; if (y0 < 0) break; c.save(); c.globalAlpha = a * (1 - u * 0.85); c.translate(dx + Math.sin(i * 1.7 + t * 1.6) * amp * (0.3 + u), wy + (i + 1) * sh * squash); c.scale(1, -1); c.drawImage(o.el, 0, y0 * o.k, o.el.width, sh * o.k, 0, 0, o.W, sh * squash + 0.5); c.restore(); }
}

function paint(c, w, h, t, dt) {
  tick(dt);
  const D = dark(), mv = !still(), wl = h * 0.46, dist = S ? S.dist : 0, unit = Math.max(w, 700) * 0.42, ox = w * 0.5, P = D ? EVE : MORN, T = mv ? t : 2, run = dist * unit;
  c.drawImage(once("sky", D, w, wl + 2, (g) => heaven(g, w, h, wl, D, P)).el, 0, 0, w, wl + 2);
  const [sx, sy, sr] = lightAt(w, h, wl, D);
  /* Geese on their way, high and slow. */
  { const gx = w * 1.15 - ((T * 9 + run * 0.02) % (w * 1.5)), gy = wl * 0.36, z = h * 0.011; c.strokeStyle = D ? "#0a1129" : "#5d6884"; c.lineWidth = Math.max(1.2, z * 0.26); c.lineCap = "round"; c.beginPath(); for (let i = -3; i <= 4; i++) { const x = gx + Math.abs(i) * z * 2.5, y = gy + i * z * 1.15, f = Math.sin(T * 5 + i * 1.3) * z * 0.6; c.moveTo(x - z * 0.9, y - f); c.quadraticCurveTo(x - z * 0.3, y - z * 0.35, x, y); c.quadraticCurveTo(x + z * 0.3, y - z * 0.35, x + z * 0.9, y - f); } c.stroke(); }
  /* Three lines of hills, each at its own pace. */
  for (const [i, u, amp, seed, wide, k, lit, sharp] of [[0, 0.02, 0.235, 12, 0.42, P.far, P.farLit, 2], [1, 0.04, 0.15, 33, 0.34, P.mid, P.midLit, 1], [2, 0.07, 0.085, 8, 0.3, P.low, P.midLit, 0]]) { const W = Math.ceil(w + COURSE * unit * u + 60), H = Math.ceil(h * amp + 4); c.drawImage(once("hill" + i, D, W, H, (g) => range(g, W, H, h * amp, seed, h * wide, k, lit, P.mist, sharp)).el, -Math.min(run * u, W - w), wl + 1 - H, W, H); }
  /* The water: the sky's colors, the bank turned over, and the light's path. */
  sky(c, w, h, P.water, wl, h);
  const B = Math.ceil(Math.max(h * 5.2, w + 200)), H = Math.ceil(h * 0.25), bank = once("bank", D, B, H, (g) => farBank(g, B, h, H, D, P)), b0 = -((run * 0.14 + h * 0.1) % B);
  for (const x of [b0, b0 + B]) if (x < w && x > -B) { c.drawImage(bank.el, x, wl - H + 1, B, H); mirror(c, bank, x, H, wl + 1, H * 0.86, 0.62, D ? 0.7 : 0.62, h * 0.004, T); }
  for (const x of [b0, b0 + B]) { const mx = x + (MILL - 0.055) * h, q = h * 0.046; if (mx < -q || mx > w + q) continue; c.save(); c.translate(mx, wl - q * 0.78); c.rotate(-T * 0.5); c.strokeStyle = P.timberLo; c.lineWidth = q * 0.13; c.beginPath(); c.arc(0, 0, q, 0, TAU); c.moveTo(q * 0.72, 0); c.arc(0, 0, q * 0.72, 0, TAU); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(a) * q * 1.12, Math.sin(a) * q * 1.12); } c.stroke(); c.restore(); }
  c.strokeStyle = alpha(P.glint, D ? 0.35 : 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(0, wl + 1.5); c.lineTo(w, wl + 1.5); c.stroke();
  ripples(c, w, h, wl, run, T, P, sx, D);
  /* Two swans under the far bank. */
  const span = w + 200, sw = ((((w * 0.2 - run * 0.2) % span) + span) % span) - 100; for (const [d, q] of [[0, 1], [0.055, 0.86]]) swan(c, sw + d * h, wl + h * 0.034 + (mv ? Math.sin(t * 1.3 + d * 40) * 0.6 : 0), h * 0.03 * q, D);
  /* Mist that lies on the water. */
  const puff = once("mist", D, 400, 80, (g) => { g.translate(200, 40); g.scale(1, 0.19); glow(g, 0, 0, 200, P.mist, D ? 0.55 : 0.75); });
  const mist = (n, y, hh, ww, sp, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) { const W = w + ww * 2, x = ((((r() * W - run * sp + T * (3 + r() * 5)) % W) + W) % W) - ww; c.globalAlpha = 0.5 + r() * 0.5; c.drawImage(puff.el, x - ww / 2, y + (r() - 0.5) * hh * 0.7 - hh / 2, ww * (0.8 + r() * 0.5), hh); } c.globalAlpha = 1; };
  mist(7, wl + h * 0.002, h * 0.075, h * 0.75, 0.14, 5);
  /* The finish: two posts and a line of pennants across the river. */
  if (S) { const fx = ox + (COURSE - dist) * unit; if (fx < w + 200) { c.strokeStyle = D ? "#d9d2c0" : "#3a2f2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, wl + h * 0.03); c.lineTo(fx, wl - h * 0.1); c.moveTo(fx + h * 0.05, h * 0.97); c.lineTo(fx + h * 0.05, h * 0.52); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx, wl - h * 0.1); c.quadraticCurveTo(fx + h * 0.04, h * 0.4, fx + h * 0.05, h * 0.52); c.stroke(); for (let i = 1; i < 9; i++) { const u = i / 9, px = lerp(fx, fx + h * 0.05, u), py = lerp(wl - h * 0.1, h * 0.52, u) + Math.sin(u * Math.PI) * h * 0.035; c.fillStyle = i % 2 ? "#c8452c" : "#f3ead2"; c.beginPath(); c.moveTo(px - 4, py); c.lineTo(px + 4, py); c.lineTo(px, py + 9 + u * 6); c.fill(); } } }
  /* The other boat, in the far lane, and the buoys between the lanes. */
  if (S) boat(c, ox + (S.rival - dist) * unit * 0.6 - w * 0.02, wl + h * 0.045, Math.min(w * 0.36, h * 0.5), t, null, D, mv);
  mist(4, wl + h * 0.09, h * 0.07, h * 0.9, 0.55, 9);
  const gap = unit * 0.8, q = h * 0.0085; for (let x = gap - ((run * 0.8) % gap) - 20; x < w + 20; x += gap) { const y = wl + h * 0.125 + (mv ? Math.sin(t * 1.7 + x * 0.01) * 0.8 : 0); disc(c, alpha("#000000", 0.16), x, y + q * 1.1, q * 1.7, q * 0.5); disc(c, D ? "#9a6a58" : "#e8743c", x, y, q); disc(c, D ? "#c99a84" : "#ffc48c", x + q * 0.3, y - q * 0.35, q * 0.4); }
  /* Puddles the blades leave, and the wake. */
  const by = h * 0.76, L = Math.min(w * 0.9, h * 1.25), seat = (i) => ox + L * (0.3 - i * 0.2), sp = S ? clamp((S.target - S.dist) * 1.4) : 0;
  if (S) for (const p of S.puddles) { const x = seat(p.seat) - (dist - p.x) * unit - L * 0.02, a = clamp(1 - p.age / 5) * 0.5; if (x < -120) continue; c.fillStyle = alpha(D ? "#0a1230" : "#2f5f78", a * 0.45); c.beginPath(); c.ellipse(x, by + L * 0.085, 7 + p.age * 12, 2.2 + p.age * 3, 0, 0, TAU); c.fill(); c.lineWidth = 1.5; for (const k of [1, 1.8]) { c.strokeStyle = alpha(P.glint, a / k); c.beginPath(); c.ellipse(x, by + L * 0.085, (8 + p.age * 16) * k, (2.5 + p.age * 4) * k, 0, 0, TAU); c.stroke(); } }
  const wy = by + L * 0.03, st = ox - L * 0.5; c.lineCap = "round"; for (let i = 0; i < 9; i++) { const u = i / 9, x = st - u * L * 0.5, a = (0.12 + sp * 0.5) * (1 - u), wob = mv ? Math.sin(t * 3 + i * 1.4) * 1.5 : 0; c.strokeStyle = alpha(P.glint, a); c.lineWidth = 1.6 - u * 0.6; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + L * 0.03, wy + s * u * L * 0.028 + wob * 0.3); c.quadraticCurveTo(x, wy + s * (u + 0.05) * L * 0.032, x - L * 0.035, wy + s * (u + 0.1) * L * 0.036 + wob); } c.stroke(); }
  c.strokeStyle = alpha(P.glint, 0.25 + sp * 0.4); c.lineWidth = 1.5; c.beginPath(); c.moveTo(ox + L * 0.51, wy + 1); c.quadraticCurveTo(ox + L * 0.4, wy + L * 0.012, ox + L * 0.24, wy + L * 0.02); c.stroke();
  /* The corners fall away from the light; our boat and its words come after. */
  const v = c.createRadialGradient(sx, h * 0.45, h * 0.4, w * 0.5, h * 0.5, Math.max(w, h) * 0.78); v.addColorStop(0, alpha("#0a1024", 0)); v.addColorStop(1, alpha(D ? "#040817" : "#24324e", D ? 0.5 : 0.24)); c.fillStyle = v; c.fillRect(0, 0, w, h);
  boat(c, ox, by, L, t, S, D, mv);
  /* Reeds near the eye. */
  const rr = rng(77), RW = w + 300; for (let i = 0; i < 7; i++) { const x = ((((rr() * RW - run * 1.25) % RW) + RW) % RW) - 150, v = i % 3, hh = h * (0.12 + rr() * 0.07), o = once("reed" + v, D, 170, 210, (g) => reeds(g, 170, 210, v, P)); c.save(); c.translate(x, h + 3); c.transform(1, 0, mv ? Math.sin(t * 1.1 + i * 1.9) * 0.05 : 0, 1, 0, 0); c.drawImage(o.el, -hh * 0.405, -hh, hh * 0.81, hh); c.restore(); }
  /* The bar of the stroke: from catch to catch. It is the beat, seen. */
  if (S && hook.state === "play") {
    const bw = Math.min(w * 0.7, 420), bx0 = (w - bw) / 2, by0 = 14, u = S.phase === "stroke" ? clamp(S.at / S.period) : 0;
    c.fillStyle = alpha("#fbf7ee", 0.92); c.beginPath(); c.roundRect(bx0 - 4, by0 - 4, bw + 8, 16, 8); c.fill();
    c.fillStyle = "#14161a"; c.beginPath(); c.roundRect(bx0, by0, Math.max(8, bw * u), 8, 4); c.fill();
    c.fillRect(bx0 + bw - 2, by0 - 3, 2, 14);
    if (S.swing > 0) for (let i = 0; i < S.swing; i++) { c.fillStyle = alpha("#fbf7ee", 0.92); c.beginPath(); c.arc(bx0 + 8 + i * 16, by0 + 28, 6, 0, TAU); c.fill(); c.fillStyle = "#14161a"; c.beginPath(); c.arc(bx0 + 8 + i * 16, by0 + 28, 3, 0, TAU); c.fill(); }
  }
}
/* Ripples: small and close far off, long and slow near by, and brightest
   where the light falls. */
function ripples(c, w, h, wl, run, T, P, sx, D) {
  const r = rng(3), hh = h - wl; for (const near of [0, 1]) { c.beginPath(); for (let i = 0; i < 34; i++) { const d = near ? 0.35 + r() * 0.65 : r() * 0.4, W = w + 240, x = ((((r() * W - run * (0.2 + d * 0.95) + T * 3) % W) + W) % W) - 120, y = wl + 4 + d * d * hh, l = (10 + r() * 46) * (0.35 + d), a = (0.6 + d * 1.6); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - a, x + l, y); c.quadraticCurveTo(x, y + a * 0.6, x - l, y); } c.fillStyle = alpha(P.glint, near ? 0.2 : 0.26); c.fill(); }
  for (const [k, a] of [[1.7, 0.2], [1, 0.62]]) { c.beginPath(); for (let i = 0; i < 46; i++) { const d = i / 46, y = wl + 3 + Math.pow(d, 1.25) * hh, f = 0.5 + 0.5 * Math.sin(i * 2.3 + T * 1.3), ww = (3 + d * h * 0.075) * (0.35 + f) * k, x = sx + Math.sin(i * 1.7 + T * 0.8) * (2 + d * h * 0.03), z = 0.7 + d * 2; c.moveTo(x - ww, y); c.quadraticCurveTo(x, y - z, x + ww, y); c.quadraticCurveTo(x, y + z, x - ww, y); } c.fillStyle = alpha(P.path, a * (D ? 0.6 : 1)); c.fill(); }
}
function swan(c, x, y, s, D) { const k = D ? "#aeb9de" : "#fffaf0", lo = D ? "#7682ad" : "#dcc9bb"; c.fillStyle = alpha(k, 0.25); c.beginPath(); c.ellipse(x, y + s * 0.2, s * 0.6, s * 0.12, 0, 0, TAU); c.fill(); c.fillStyle = lo; c.beginPath(); c.moveTo(x - s * 0.72, y - s * 0.36); c.quadraticCurveTo(x - s * 0.5, y + s * 0.1, x, y + s * 0.08); c.quadraticCurveTo(x + s * 0.5, y + s * 0.06, x + s * 0.46, y - s * 0.2); c.fill(); c.fillStyle = k; c.beginPath(); c.moveTo(x - s * 0.76, y - s * 0.42); c.quadraticCurveTo(x - s * 0.2, y - s * 0.6, x + s * 0.46, y - s * 0.2); c.quadraticCurveTo(x, y + s * 0.02, x - s * 0.76, y - s * 0.42); c.fill(); c.strokeStyle = k; c.lineWidth = s * 0.13; c.lineCap = "round"; c.beginPath(); c.moveTo(x + s * 0.4, y - s * 0.14); c.bezierCurveTo(x + s * 0.72, y - s * 0.4, x + s * 0.3, y - s * 0.7, x + s * 0.48, y - s * 0.94); c.stroke(); poly(c, "#e08a3a", [[x + s * 0.52, y - s * 1.02], [x + s * 0.76, y - s * 0.86], [x + s * 0.5, y - s * 0.87]]); }
function reeds(c, W, H, v, P) { const r = rng(50 + v); for (let i = 0; i < 24; i++) { const x = W * (0.32 + r() * 0.36), top = H * (0.05 + r() * 0.5), lean = (r() - 0.5) * W * 0.5 + (x - W / 2) * 0.7, b = 3 + r() * 2.4; c.fillStyle = P.reed[Math.floor(i / 9)]; c.beginPath(); c.moveTo(x - b, H); c.quadraticCurveTo(x + lean * 0.15 - b, H * 0.5, x + lean, top); c.quadraticCurveTo(x + lean * 0.25 + b, H * 0.52, x + b, H); c.fill(); } for (let i = 0; i < 3 + v; i++) { const x = W * (0.38 + r() * 0.24), l = (r() - 0.5) * W * 0.3, y = H * (0.06 + r() * 0.24); c.strokeStyle = P.reed[1]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, H); c.quadraticCurveTo(x + l * 0.2, H * 0.5, x + l, y); c.stroke(); c.save(); c.translate(x + l, y + 13); c.rotate(l * 0.004); c.fillStyle = P.tail; c.beginPath(); c.roundRect(-4.5, -13, 9, 32, 4.5); c.fill(); box(c, alpha("#ffffff", 0.14), 1, -9, 2, 24); c.restore(); } }

/* A long boat, bow to the right. With S it is ours: four rowers and the cox,
   each oar where its rower's word is. The hull and the crew are painted to a
   sheet of their own first, so that the water can hold them turned over. */
function boat(c, x, y, L, t, S, D, mv) {
  const n = 4, bob = mv ? Math.sin(t * 1.6 + (S ? 0 : 2)) * L * 0.004 : 0, hh = L * 0.045, s = L * 0.125, wd = L * 0.031, rows = S ? S.rowers : null; y += bob;
  const ink = S ? (D ? "#11141f" : "#22252c") : D ? "#2a3664" : "#5a6c88", K = S ? { ink, far: D ? "#090b13" : "#15171c", fur: D ? "#4a4f63" : "#666670", back: D ? "#1d2233" : "#363a44", rim: D ? "#7d8cc0" : "#ffdfa6", oar: "#eee0c2", eye: "#f6efdf", pupil: "#14161a" } : { ink, far: D ? "#212b55" : "#4c5d79", fur: D ? "#4a578a" : "#8696ae", back: D ? "#35427a" : "#687a96", rim: D ? "#6d7bb0" : "#c6cfda", oar: D ? "#7681ad" : "#dbe1e8", eye: D ? "#a9b4dc" : "#eef1f5", pupil: ink };
  const o = once(S ? "crew" : "others", "", Math.ceil(L * 1.2), Math.ceil(s * 1.36 + wd + 4), () => {}), g = o.g, X = L * 0.6, Y = s * 1.36; g.clearRect(0, 0, o.W, o.H); if (x + L * 0.6 < 0 || x - L * 0.6 > c.canvas.width) return;
  const pose = []; for (let i = n - 1; i >= 0; i--) {
    const r = rows ? rows[i] : null, sx = L * (0.3 - i * 0.2);
    let u, out;   // u: how far through the pull; out: the blade is clear of the water
    if (r && S.phase === "stroke") { u = r.you ? r.typed / Math.max(1, r.word.length) : clamp((S.at - 0.3) / Math.max(0.2, r.endAt - 0.3)); if (r.done) { const back = clamp((S.at - r.doneAt) / Math.max(0.3, S.period - r.doneAt)); u = 1 - ease(back); out = true; } else out = false; if (r.miss) { u = 0.5; out = false; } }
    else if (r) { u = 0; out = true; } else { const ph = mv ? (t * 0.33 + 0.2) % 1 : 0; u = ph < 0.5 ? ph * 2 : 2 - ph * 2; out = ph >= 0.5; }
    pose.push({ r, sx, u, out, k: { ...K, band: r ? r.band : D ? "#56639a" : "#8fa0ba", blade: r && r.you ? "#c8452c" : K.oar, splash: !!(r && !out && S.phase === "stroke" && !r.miss && mv), water: y + hh * 1.9 } });
  }
  /* Inside the hull, the crew, and then its near side over their hips. */
  const hull = S ? (D ? ["#6b4838", "#3c2822", "#231817"] : ["#b9713f", "#8a4c2c", "#5c3020"]) : D ? ["#4a5890", "#2c386a", "#1e284f"] : ["#8b9db8", "#64768f", "#4a5a72"], sheer = (u) => Y - L * 0.012 * u * u - L * 0.004;
  g.fillStyle = mix(hull[2], "#000000", 0.35); g.beginPath(); g.moveTo(X - L * 0.47, Y); g.quadraticCurveTo(X, Y - hh * 0.62, X + L * 0.47, Y - hh * 0.05); g.lineTo(X + L * 0.4, Y + hh * 0.3); g.lineTo(X - L * 0.4, Y + hh * 0.3); g.fill();
  cox(g, X - L * 0.435, Y + hh * 0.1, s, K, !!S);
  for (const p of pose) rower(g, X + p.sx, Y, s, p.u, p.k, mv ? t : 1);
  const hg = g.createLinearGradient(0, Y - hh * 0.2, 0, Y + wd); hg.addColorStop(0, hull[0]); hg.addColorStop(0.4, hull[1]); hg.addColorStop(1, hull[2]);
  g.fillStyle = hg; g.beginPath(); g.moveTo(X - L * 0.525, sheer(1)); g.quadraticCurveTo(X - L * 0.26, sheer(0.1), X, sheer(0)); g.quadraticCurveTo(X + L * 0.27, sheer(0.1), X + L * 0.535, sheer(1.15)); g.bezierCurveTo(X + L * 0.49, Y + wd * 0.5, X + L * 0.42, Y + wd, X + L * 0.3, Y + wd); g.lineTo(X - L * 0.32, Y + wd); g.bezierCurveTo(X - L * 0.44, Y + wd, X - L * 0.49, Y + wd * 0.4, X - L * 0.525, sheer(1)); g.fill();
  g.strokeStyle = alpha("#000000", 0.16); g.lineWidth = Math.max(0.7, L * 0.0013); for (const v of [0.38, 0.68]) { g.beginPath(); g.moveTo(X - L * (0.5 - v * 0.05), Y + wd * (v - 0.12)); g.quadraticCurveTo(X, Y + wd * (v + 0.1), X + L * (0.51 - v * 0.06), Y + wd * (v - 0.2)); g.stroke(); }
  g.strokeStyle = S ? "#f2e6ca" : D ? "#8a96c4" : "#dfe5ec"; g.lineWidth = Math.max(1.6, L * 0.0058); g.lineCap = "round"; g.beginPath(); g.moveTo(X - L * 0.522, sheer(1)); g.quadraticCurveTo(X - L * 0.26, sheer(0.1), X, sheer(0)); g.quadraticCurveTo(X + L * 0.27, sheer(0.1), X + L * 0.532, sheer(1.15)); g.stroke();
  if (S) { poly(g, "#c8452c", [[X + L * 0.41, sheer(0.72) + L * 0.004], [X + L * 0.525, sheer(1.14) + L * 0.003], [X + L * 0.482, Y + wd * 0.45], [X + L * 0.435, Y + wd * 0.55]]); }
  disc(g, S ? "#fbf7ee" : K.oar, X + L * 0.534, sheer(1.15), Math.max(1.6, L * 0.0055));
  /* On the water: its shade, itself turned over, and then itself. */
  const wy = y + wd; disc(c, alpha(D ? "#050a1c" : "#1d3a4c", 0.3), x, wy + hh * 0.12, L * 0.5, hh * 0.32);
  mirror(c, o, x - X, Y + wd, wy, Y + wd - 2, 0.62, D ? 0.42 : 0.4, L * 0.004, mv ? t : 1);
  c.drawImage(o.el, x - X, y - Y, o.W, o.H);
  c.strokeStyle = alpha(D ? "#cdd8ff" : "#ffffff", 0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(x - L * 0.42, wy); c.quadraticCurveTo(x, wy + 1.4, x + L * 0.42, wy); c.stroke();
  if (S && D) { const lx = x + L * 0.47, ly = y - hh * 1.5; glow(c, lx, ly, L * 0.17, "#ffc468", 0.6); c.fillStyle = alpha("#ffcf7a", 0.4); for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(lx + (mv ? Math.sin(t * 2 + i * 2) * 2 : 0), wy + 4 + i * hh * 0.28, hh * (0.5 - i * 0.05), 1.3, 0, 0, TAU); c.fill(); } c.strokeStyle = "#1a1412"; c.lineWidth = Math.max(1.4, hh * 0.09); c.beginPath(); c.moveTo(lx, y - hh * 0.3); c.lineTo(lx, ly + hh * 0.36); c.arc(lx, ly - hh * 0.42, hh * 0.16, Math.PI, 0); c.stroke(); box(c, "#1a1412", lx - hh * 0.26, ly - hh * 0.42, hh * 0.52, hh * 0.84); box(c, "#ffdf9a", lx - hh * 0.18, ly - hh * 0.28, hh * 0.36, hh * 0.58); disc(c, "#fffbe6", lx, ly + hh * 0.04, hh * 0.09, hh * 0.17); }
  for (const p of pose) oarOf(c, x + p.sx, y, s, p.u, p.out, p.k, mv ? t : 1);
  for (const { r, sx: dx, u } of pose) { const sx = x + dx;
    if (r && r.you) { const ty = y - s * 1.5; c.fillStyle = "#fbf7ee"; c.beginPath(); c.roundRect(sx - 19, ty, 38, 18, 5); c.fill(); c.fillStyle = "#14161a"; c.font = "700 12px ui-monospace, Menlo, monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("You", sx, ty + 9.5); c.beginPath(); c.moveTo(sx - 5, ty + 18); c.lineTo(sx + 5, ty + 18); c.lineTo(sx, ty + 24); c.fill(); }
    else if (r && L > 620 && r.word && S.phase === "stroke") plate(c, sx, y - s * 1.42, r.word, { done: r.done ? r.word.length : Math.floor(r.word.length * clamp(u)), size: 12, pad: 5 }); }
}
/* A gorilla's head, one unit across, facing left: the crest, the ear, the
   brow, the muzzle, an eye, and the bandana with its knot and two tails. */
function headOf(c, k, flap) {
  c.fillStyle = k.ink; c.beginPath(); c.moveTo(-0.4, 0.2); c.bezierCurveTo(-0.52, -0.1, -0.42, -0.42, -0.08, -0.5); c.bezierCurveTo(0.24, -0.58, 0.5, -0.34, 0.5, 0); c.bezierCurveTo(0.5, 0.3, 0.3, 0.5, 0.04, 0.5); c.bezierCurveTo(-0.2, 0.52, -0.36, 0.42, -0.4, 0.2); c.fill();
  c.strokeStyle = k.rim; c.lineWidth = 0.05; c.lineCap = "round"; c.beginPath(); c.moveTo(0.45, 0.16); c.quadraticCurveTo(0.42, 0.32, 0.28, 0.42); c.stroke();
  disc(c, k.fur, 0.16, 0.06, 0.08, 0.11); disc(c, k.ink, 0.17, 0.07, 0.04, 0.06);
  disc(c, k.fur, -0.3, 0.02, 0.17, 0.16); disc(c, k.fur, -0.38, 0.24, 0.26, 0.2, 0.15); c.strokeStyle = k.ink; c.lineWidth = 0.035; c.beginPath(); c.moveTo(-0.58, 0.31); c.quadraticCurveTo(-0.4, 0.37, -0.24, 0.27); c.stroke(); disc(c, k.ink, -0.55, 0.15, 0.04, 0.03);
  disc(c, k.eye, -0.27, 0.01, 0.095, 0.1); disc(c, k.pupil, -0.3, 0.02, 0.048, 0.055); c.strokeStyle = k.ink; c.lineWidth = 0.075; c.beginPath(); c.moveTo(-0.47, -0.07); c.quadraticCurveTo(-0.3, -0.15, -0.12, -0.07); c.stroke();
  const lo = mix(k.band, "#000000", 0.25); for (const [b, d, q] of [[lo, 0.16, 0], [k.band, 0, 1]]) { const f = Math.sin(flap + q) * 0.07; c.fillStyle = b; c.beginPath(); c.moveTo(0.42, -0.27); c.quadraticCurveTo(0.7, -0.36 + d + f, 1, -0.3 + d + f * 2); c.lineTo(0.94, -0.12 + d + f * 2); c.quadraticCurveTo(0.68, -0.16 + d + f, 0.44, -0.12); c.fill(); }
  c.fillStyle = k.band; c.beginPath(); c.moveTo(-0.47, -0.16); c.quadraticCurveTo(0, -0.3, 0.49, -0.12); c.lineTo(0.42, -0.35); c.quadraticCurveTo(0, -0.52, -0.38, -0.37); c.closePath(); c.fill(); c.strokeStyle = alpha("#ffffff", 0.25); c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.34, -0.36); c.quadraticCurveTo(0, -0.48, 0.38, -0.33); c.stroke(); disc(c, lo, 0.45, -0.22, 0.075, 0.09);
}
/* Where a rower's parts are, from the catch (u = 0, reaching) to the finish
   (u = 1, leaning back), with the oar through the rowlock. */
function limbs(sx, y, s, u) { const a = lerp(-0.5, 0.32, u), hipX = sx + s * 0.1, hipY = y - s * 0.02, th = lerp(0.72, -0.72, u), px = sx - s * 0.32, py = y + s * 0.03, hl = s * 0.5; return { a, hipX, hipY, th, px, py, shX: hipX + Math.sin(a) * s * 0.5, shY: hipY - Math.cos(a) * s * 0.5, hdX: hipX + Math.sin(a) * s * 0.74 - s * 0.06, hdY: hipY - Math.cos(a) * s * 0.76, hx: px - Math.sin(th) * hl, hy: py - Math.cos(th) * hl * 0.8 }; }
function rower(c, sx, y, s, u, k, t) {
  const p = limbs(sx, y, s, u), arm = (col, dx, dy, lw) => { const x0 = p.shX - s * 0.06 + dx, y0 = p.shY + s * 0.08 + dy, bend = s * (0.05 + u * 0.2); c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + p.hx) / 2 + s * 0.04 * u + dx, (y0 + p.hy) / 2 + bend, p.hx + dx * 0.5, p.hy); c.stroke(); };
  /* the far leg and arm, then the near leg, braced toward the stern */
  c.lineCap = "round"; c.lineJoin = "round"; const knee = lerp(0.4, 0.2, u); for (const [col, dx, lw] of [[k.far, -0.05, 0.15], [k.ink, 0, 0.17]]) { c.strokeStyle = col; c.lineWidth = s * lw; c.beginPath(); c.moveTo(p.hipX + dx * s, p.hipY - s * 0.05); c.quadraticCurveTo(p.hipX - s * 0.2 + dx * s, p.hipY - s * (knee + 0.14), p.hipX - s * 0.36 + dx * s, p.hipY - s * knee * 0.6); c.lineTo(p.hipX - s * 0.5 + dx * s, p.hipY + s * 0.04); c.stroke(); if (col === k.ink) arm(k.far, -s * 0.05, -s * 0.01, s * 0.12); }
  /* the body: a deep chest, great shoulders, and a paler back */
  c.save(); c.translate(p.hipX, p.hipY); c.rotate(p.a); c.scale(s, s);
  c.fillStyle = k.ink; c.beginPath(); c.moveTo(-0.17, 0.08); c.bezierCurveTo(-0.24, -0.1, -0.24, -0.34, -0.17, -0.52); c.bezierCurveTo(-0.08, -0.66, 0.12, -0.66, 0.2, -0.52); c.bezierCurveTo(0.29, -0.34, 0.26, -0.06, 0.18, 0.08); c.fill();
  c.fillStyle = k.back; c.beginPath(); c.moveTo(0.1, -0.46); c.bezierCurveTo(0.24, -0.4, 0.24, -0.1, 0.13, 0.04); c.bezierCurveTo(0.06, -0.08, 0.02, -0.34, 0.1, -0.46); c.fill();
  c.strokeStyle = k.rim; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0.17, -0.545); c.bezierCurveTo(0.262, -0.42, 0.262, -0.16, 0.215, -0.02); c.stroke(); c.restore();
  arm(k.ink, 0, 0, s * 0.15); c.strokeStyle = k.back; c.lineWidth = s * 0.03; c.beginPath(); c.arc(p.shX - s * 0.04, p.shY + s * 0.09, s * 0.095, -1.3, 0.9); c.stroke();
  c.save(); c.translate(p.hdX, p.hdY); c.rotate(p.a * 0.45); c.scale(s * 0.43, s * 0.43); headOf(c, k, t * 3 + sx); c.restore();
}
/* The oar over the side: its rigger, its shaft, its blade, and the hands. */
function oarOf(c, sx, y, s, u, out, k, t) {
  const p = limbs(sx, y, s, u), th = p.th, len = s * 1.55, bx = p.px + Math.sin(th) * len, by = out ? p.py + Math.cos(th) * len * 0.5 : Math.max(p.py + Math.cos(th) * len * 0.75, k.water - s * 0.1);
  c.strokeStyle = mix(k.oar, "#6a6f7c", 0.55); c.lineWidth = Math.max(1, s * 0.024); c.lineJoin = "round"; c.beginPath(); c.moveTo(p.px - s * 0.17, y - s * 0.03); c.lineTo(p.px, p.py + s * 0.05); c.lineTo(p.px + s * 0.17, y - s * 0.03); c.stroke();
  if (!out) { c.fillStyle = alpha("#ffffff", 0.22); c.beginPath(); c.ellipse(bx, k.water + s * 0.02, s * 0.2, s * 0.045, 0, 0, TAU); c.fill(); }
  c.lineCap = "round"; c.strokeStyle = mix(k.oar, "#6b4a30", 0.35); c.lineWidth = Math.max(2, s * 0.058); c.beginPath(); c.moveTo(p.hx, p.hy); c.lineTo(bx, by); c.stroke(); c.strokeStyle = k.oar; c.lineWidth = Math.max(1, s * 0.03); c.beginPath(); c.moveTo(p.hx, p.hy); c.lineTo(bx, by); c.stroke();
  const ang = Math.atan2(by - p.hy, bx - p.hx) - Math.PI / 2; c.save(); c.translate(bx, by); c.rotate(ang); c.scale(s * (out ? 0.55 : 1), s); c.fillStyle = k.blade; c.beginPath(); c.moveTo(-0.025, -0.06); c.bezierCurveTo(-0.09, 0.04, -0.09, 0.2, -0.075, 0.3); c.quadraticCurveTo(0, 0.33, 0.075, 0.3); c.bezierCurveTo(0.09, 0.2, 0.09, 0.04, 0.025, -0.06); c.fill(); c.fillStyle = alpha("#000000", 0.16); c.beginPath(); c.moveTo(0, -0.05); c.lineTo(0, 0.315); c.quadraticCurveTo(0.05, 0.315, 0.075, 0.3); c.bezierCurveTo(0.09, 0.2, 0.09, 0.04, 0.025, -0.06); c.fill(); if (!out) { c.fillStyle = alpha("#2f5f78", 0.3); c.fillRect(-0.1, 0.12, 0.2, 0.22); } c.restore();
  if (out && u > 0.02) { c.fillStyle = alpha("#ffffff", 0.6); for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i * 0.33) % 1; c.beginPath(); c.arc(bx - Math.sin(ang) * s * 0.3 + (i - 1) * s * 0.04, by + Math.cos(ang) * s * 0.3 + f * s * 0.2, Math.max(0.8, s * 0.014), 0, TAU); c.fill(); } }
  if (k.splash && u > 0) { c.fillStyle = alpha("#ffffff", 0.6); c.beginPath(); c.ellipse(bx - s * 0.03, k.water, s * 0.22, s * 0.04, 0, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { const f = (u * 2.2 + i * 0.21) % 1; c.beginPath(); c.arc(bx + s * (i - 2) * 0.06 + f * s * 0.1, k.water - Math.sin(f * Math.PI) * s * (0.1 + (i % 3) * 0.05), Math.max(0.9, s * 0.018), 0, TAU); c.fill(); } }
  for (const [d, col] of [[0.07, k.far], [0, k.ink]]) disc(c, col, p.hx + (bx - p.hx) * d * 0.6, p.hy + (by - p.hy) * d * 0.6, s * 0.075, s * 0.068); disc(c, k.fur, p.hx - s * 0.03, p.hy - s * 0.005, s * 0.022, s * 0.03);
}
/* The cox, at the stern, facing the crew, with the rudder's lines in hand. */
function cox(c, x, y, s0, K, ours) {
  const s = s0 * 0.86; c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.strokeStyle = K.ink; c.lineWidth = 0.17; c.beginPath(); c.moveTo(-0.02, -0.06); c.quadraticCurveTo(0.24, -0.36, 0.34, -0.02); c.stroke();
  c.fillStyle = K.ink; c.beginPath(); c.moveTo(-0.2, 0.06); c.bezierCurveTo(-0.29, -0.1, -0.29, -0.38, -0.18, -0.52); c.bezierCurveTo(-0.08, -0.62, 0.1, -0.62, 0.16, -0.5); c.bezierCurveTo(0.24, -0.34, 0.24, -0.08, 0.17, 0.06); c.fill();
  c.fillStyle = ours ? "#e0b23a" : K.back; c.beginPath(); c.moveTo(-0.13, -0.55); c.quadraticCurveTo(0, -0.46, 0.14, -0.53); c.quadraticCurveTo(0.24, -0.3, 0.2, -0.1); c.quadraticCurveTo(0, -0.04, -0.22, -0.1); c.quadraticCurveTo(-0.26, -0.4, -0.13, -0.55); c.fill(); if (ours) { c.fillStyle = alpha("#000000", 0.15); c.beginPath(); c.moveTo(-0.13, -0.55); c.quadraticCurveTo(-0.26, -0.4, -0.22, -0.1); c.lineTo(-0.1, -0.075); c.quadraticCurveTo(-0.14, -0.36, -0.05, -0.51); c.fill(); }
  c.strokeStyle = K.ink; c.lineWidth = 0.13; c.beginPath(); c.moveTo(0, -0.42); c.quadraticCurveTo(0.08, -0.14, 0.3, -0.2); c.stroke(); disc(c, K.fur, 0.31, -0.2, 0.05);
  c.save(); c.translate(0.05, -0.76); c.scale(-0.43, 0.43); headOf(c, { ...K, band: ours ? "#e0b23a" : K.back, rim: K.fur }, 1); c.restore(); c.restore();
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey, { enter: false });
ui.onStart(fresh);
