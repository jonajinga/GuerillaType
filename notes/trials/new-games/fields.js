/* Field by Field: a game of ground for several players (plans/new-games.md).
   A map of small fields seen from above. The word on a field that borders
   your land takes it. The other three are pacers, run by the page. A trial,
   not site code. */
import { shell, stage, keys, board, sound, hook, rng, clamp, lerp, ease, typist, plate, TAU, mix, alpha, still, dark } from "./kit.js";

const WORDS = `
ant arm bee box cup day egg elm fig fox gap hat hay ivy jam jug key lid log map nut oak owl pan pie rug sun tea urn van wax yak zip bat bud cow dew fog hen ink net oar pig rye sky toe web
acre barn bell calf corn deer dusk east fern foal gate goat hill idea jump kite lamb lane mill nest oats path plum quiz rain seed tree unit vine wool yard zero bark clay dock echo farm glen herb iron knot leaf moon nook pond reed shed turf veil wind
apple berry brook cider clock daisy earth fence field grass hedge honey inlet jolly kneel ladle maple night olive piano plant quilt river sheep table uncle valve wheat yield zebra acorn bench cloud drift eagle fruit grain heron ivory joint latch mossy orbit petal roost stone torch viola water
almond basket bridge carrot donkey engine forest garden harbor island jacket kettle ladder meadow needle orange parcel quarry rabbit saddle tunnel umpire valley window yellow zigzag
acrobat blanket cabbage chimney dolphin evening farmers gallery harvest iceberg journey kitchen lantern morning nothing orchard pasture quarter rainbow saucers thunder upright village weather younger
aqueduct building children daylight elephant farmyard greenery hedgerow interest junction keepsake lavender mountain notebook overcoat pavement question railways sandwich together umbrella vineyard woodland yearbook
adventure blueberry carpenter direction evergreen fireplace grassland highlight invention junctions knowledge landscape moonlight neighbors orchestra pineapple quicksand raspberry scarecrow telephone underline vegetable waterfall yesterday
appearance basketball calculator dictionary earthquake friendship gooseberry helicopter importance journalist kilometers locomotive millstones nightshade occupation playground questioned restaurant strawberry throughout university vegetables watermelon
agriculture butterflies combination development electricity furthermore grasshopper blacksmiths dragonflies lighthouses handwriting independent legislature marketplace nightingale observation partnership quarterback resemblance storyteller temperature underground wheelbarrow
architecture championship conservation encyclopedia firefighters grandmothers headquarters independence kindergarten intersection marketplaces neighborhood organization presentation quarterbacks refrigerator southwestern thunderstorm unbelievable veterinarian wholehearted`.trim().split(/\s+/);
const BYLEN = []; for (const w of WORDS) (BYLEN[w.length] ||= []).push(w);

/* ---------- The rules. Fields are numbered on a map seven wide and five
   high; a tall stage shows the same map turned. Times are in seconds. */
const C = 7, R = 5, N = C * R, ROUND = 120, FENCE = 6, WAIT = 2, LOOK = 0.5, GLANCE = 0.4, MOST = 6;
const WHO = [
  { name: "You", mark: "circle", k: "#17191d", home: [0, 4] },
  { name: "Moss", mark: "triangle", k: "#1c6b45", home: [0, 0], pace: 0.8 },
  { name: "Thistle", mark: "square", k: "#8b3a9c", home: [6, 0], pace: 1 },
  { name: "Pebble", mark: "diamond", k: "#2459b8", home: [6, 4], pace: 1.15 },
];
const PAPER = "#fbf7ee", INK = "#17191d";
const NEAR = Array.from({ length: N }, (_, i) => { const c = i % C, r = (i / C) | 0, o = []; if (c) o.push(i - 1); if (c < C - 1) o.push(i + 1); if (r) o.push(i - C); if (r < R - 1) o.push(i + C); return o; });
const mid = (i) => Math.hypot((i % C) - 3, ((i / C) | 0) - 2);
const HOMES = WHO.map((p) => p.home[1] * C + p.home[0]);
const letters = (P, special, held) => clamp(special ? clamp(Math.round(P / 6), 6, 12) : clamp(Math.round(P / 12), 3, 7), 3, 12) + (held ? 2 : 0);

function rules(P, seed) {
  const r = rng(seed * 977 + 5), fu = r() < 0.5, fv = r() < 0.5;
  const at = (c, y) => (fv ? R - 1 - y : y) * C + (fu ? C - 1 - c : c);
  const special = { [at(3, 1)]: "mill", [at(2, 2)]: "bridge", [at(4, 2)]: "well", [at(3, 3)]: "barn" };
  const g = { P, seed, fu, fv, special, own: Array(N).fill(-1), fence: Array(N).fill(-1), took: Array(N).fill(-9), t: 0, plates: [], hot: null, lostAt: -9, keys: 0, wrong: 0, recent: [], ver: 0, on: () => {} };
  HOMES.forEach((i, p) => { g.own[i] = p; });
  const pacers = WHO.slice(1).map((w, n) => ({ p: n + 1, pace: P * w.pace, hand: typist({ wpm: P * w.pace, seed: seed * 31 + n * 7 + 3 }), i: -1, t0: 0, t1: 0, wait: WAIT }));
  g.pacers = pacers;
  const open = (i, p) => g.own[i] !== p && !HOMES.includes(i) && g.t >= g.fence[i];
  const borders = (i, p) => NEAR[i].some((j) => g.own[j] === p);
  g.count = (p) => g.own.reduce((a, o, i) => a + (o === p ? (special[i] ? 3 : 1) : 0), 0);
  const word = (n) => {
    const firsts = new Set(g.plates.map((q) => q.word[0]));
    for (const d of [0, -1, 1, -2, 2]) { const l = clamp(n + d, 3, 12), all = BYLEN[l].filter((w) => !firsts.has(w[0])), ok = all.filter((w) => !g.recent.includes(w)), from = ok.length ? ok : all; if (from.length) { const w = from[(r() * from.length) | 0]; g.recent.push(w); if (g.recent.length > 40) g.recent.shift(); return w; } }
    return null;
  };
  /* At most six plates: the special places and the rivals' fields first. A
     plate stays where it is until its field is taken. */
  const rank = (i) => (special[i] ? 0 : g.own[i] > 0 ? 1 : 2);
  const refill = () => {
    g.plates = g.plates.filter((q) => open(q.i, 0) && (q === g.hot || borders(q.i, 0)));
    if (g.hot && !g.plates.includes(g.hot)) { g.hot = null; g.lostAt = g.t; }
    const want = []; for (let i = 0; i < N; i++) if (open(i, 0) && borders(i, 0) && !g.plates.some((q) => q.i === i)) want.push(i);
    want.sort((a, b) => rank(a) - rank(b) || mid(a) - mid(b));
    for (const i of want) {
      if (g.plates.length >= MOST) { if (!special[i]) break; const out = g.plates.filter((q) => q !== g.hot && !special[q.i]).pop(); if (!out) break; g.plates.splice(g.plates.indexOf(out), 1); }
      const w = word(letters(P, special[i], g.own[i] > 0)); if (w) g.plates.push({ i, word: w, done: 0, wrong: false });
    }
  };
  const take = (i, p) => {
    const from = g.own[i]; g.own[i] = p; g.fence[i] = g.t + FENCE; g.took[i] = g.t; g.ver++;
    if (p === 0 && g.hot && g.hot.i === i) { g.plates.splice(g.plates.indexOf(g.hot), 1); g.hot = null; }
    for (const q of pacers) if (q.i === i) { q.i = -1; q.wait = g.t + (q.p === p ? GLANCE : LOOK); }
    g.on(i, p, from);
  };
  const pick = (q) => {
    const all = []; for (let i = 0; i < N; i++) if (open(i, q.p) && borders(i, q.p)) all.push(i);
    if (!all.length) { q.wait = g.t + LOOK; return; }
    const near = (a) => a.sort((x, y) => mid(x) - mid(y))[0], sp = all.filter((i) => special[i]), riv = all.filter((i) => g.own[i] >= 0), emp = all.filter((i) => g.own[i] < 0);
    q.i = sp.length ? sp[(r() * sp.length) | 0] : riv.length && (r() < 0.25 || !emp.length) ? riv[(r() * riv.length) | 0] : near(emp);
    q.t0 = g.t; q.t1 = g.t + q.hand.word(Math.min(12, letters(q.pace, special[q.i], g.own[q.i] >= 0))) / 1000;
  };
  g.step = (t) => {
    for (const q of pacers) if (q.i >= 0 && t >= q.t1) { g.t = Math.max(g.t, q.t1); take(q.i, q.p); }
    g.t = t; for (const q of pacers) if (q.i < 0 && t >= q.wait) pick(q);
    refill();
  };
  g.best = () => (g.hot ? g.hot.word.slice(g.hot.done) : g.plates.length ? [...g.plates].sort((a, b) => rank(a.i) - rank(b.i) || a.word.length - b.word.length)[0].word : "");
  /* A key: "right", "wrong", "took", or nothing if there is nothing to type. */
  g.press = (k) => {
    k = k.toLowerCase();
    if (!g.hot) {
      const q = g.plates.find((x) => x.word[0] === k);
      if (!q) { if (!g.plates.length || g.t - g.lostAt < 0.8) return ""; g.keys++; g.wrong++; return "wrong"; }
      g.hot = q;
    }
    const q = g.hot; g.keys++;
    if (q.word[q.done] !== k) { g.wrong++; q.wrong = true; return "wrong"; }
    q.wrong = false; q.done++; if (q.done < q.word.length) return "right";
    take(q.i, 0); refill(); return "took";
  };
  g.drop = () => { if (g.hot) { g.hot.done = 0; g.hot.wrong = false; g.hot = null; } };
  refill(); return g;
}

/* ---------- The round. */
const ui = shell({
  title: "Field by Field",
  rule: "Type the word on a field that borders your land to take it. The mill, the bridge, the well, and the barn count three. Three pacers, run by the page, want them too.",
  paces: [15, 25, 40, 60, 80, 100, 120, 150], pace: 60,
});
ui.line.setAttribute("aria-live", "off"); ui.line.style.cssText = "font-size:1rem;line-height:1.6;font-family:inherit;letter-spacing:0";
let round = 1, S = rules(60, round), T0 = 0, hush = null, shown = "";
hook.rules = rules;
const flag = (p) => {
  const shape = { circle: '<circle cx="11" cy="8" r="4.6"/>', triangle: '<path d="M11 2.6 16.4 12.6H5.6Z"/>', square: '<path d="M6.8 3.8h8.4v8.4H6.8Z"/>', diamond: '<path d="M11 1.8 17 8 11 14.2 5 8Z"/>' }[WHO[p].mark];
  return `<svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true" style="vertical-align:-2px;margin-right:5px"><rect x=".75" y=".75" width="20.5" height="14.5" rx="2" fill="${WHO[p].k}" stroke="${PAPER}" stroke-width="1.5"/><g fill="${PAPER}">${shape}</g></svg>`;
};
const fields = (n) => `${n} ${n === 1 ? "field" : "fields"}`;
function tell() {
  const left = Math.max(0, Math.ceil(ROUND - S.t)), n = [0, 1, 2, 3].map(S.count), s = `${left} ${n}`; if (s === shown) return; shown = s;
  ui.hud.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}, ${fields(n[0])}`;
  ui.line.innerHTML = `<span style="display:flex;flex-wrap:wrap;gap:0 10px">${WHO.map((w, p) => `<span style="white-space:nowrap">${flag(p)}${w.name} ${n[p]}</span>`).join("")}</span><span class="note">Moss, Thistle, and Pebble are pacers, run by the page.</span>`;
}
function fresh() {
  if (hush) hush();
  S = rules(ui.pace(), round++); S.on = taken; T0 = performance.now(); shown = "";
  hook.state = "play"; hook.info = S; hush = sound.ground(82.4, 1.5, 0.03); tell();
}
hook.next = () => (hook.state === "play" ? S.best() : "");
function taken(i, p, from) {
  const place = S.special[i];
  if (p === 0) {
    sound.noise({ dur: 0.14, f: 180, q: 0.8, gain: 0.16, type: "lowpass" });
    (place ? [5, 7, 9] : [3, 5]).forEach((s, n) => sound.tone(sound.step(s, 196), { dur: place ? 0.4 : 0.24, gain: 0.07, at: 0.03 + n * 0.09, type: place ? "triangle" : "sine" }));
    if (place) ui.say(`You took the ${place}.`);
  } else if (from === 0) {
    [4, 2].forEach((s, n) => sound.tone(sound.step(s, 147), { dur: 0.22, gain: 0.06, at: n * 0.11 })); if (place) ui.say(`${WHO[p].name} took the ${place} from you.`);
  } else sound.tone(sound.step(p - 1, 98), { dur: 0.22, gain: 0.03 });
}
function onKey(k) {
  if (hook.state !== "play") { if (k === "Enter") ui.go(); return; }
  if (k === "Enter") { S.drop(); return; }
  if (k === "Backspace") { if (S.hot) S.hot.wrong = false; return; }
  if (!/^[a-z]$/i.test(k)) return;
  const d = S.press(k);
  if (d === "right") sound.tone(sound.step(S.hot.done, 196), { dur: 0.09, gain: 0.05 });
  if (d === "wrong") sound.tone(92, { dur: 0.16, type: "triangle", gain: 0.1, glide: 0.7 });
}
function finish() {
  hook.state = "end"; S.drop(); if (hush) { hush(); hush = null; }
  [0, 2, 4, 7].forEach((s, i) => sound.tone(sound.step(s, 196), { dur: 0.9, gain: 0.06, at: i * 0.09 }));
  const n = [0, 1, 2, 3].map(S.count), top = Math.max(...n), win = [0, 1, 2, 3].filter((p) => n[p] === top).map((p) => WHO[p].name);
  const names = win.length < 3 ? win.join(" and ") : `${win.slice(0, -1).join(", ")}, and ${win.at(-1)}`;
  const order = [0, 1, 2, 3].sort((a, b) => n[b] - n[a] || a - b), right = S.keys - S.wrong;
  ui.finish(`<p class="big" style="font-size:1.35rem;line-height:1.25;text-wrap:balance">${names} ${win.length > 1 || win[0] === "You" ? "hold" : "holds"} the most ground</p>
    <div style="margin:10px 0 4px">${order.map((p) => `<p style="display:flex;align-items:center;padding:3px 0">${flag(p)}<span style="flex:1">${WHO[p].name}</span><span style="font-variant-numeric:tabular-nums">${n[p]}</span></p>`).join("")}</div>
    <p class="small">Pacer, run by the page: Moss, Thistle, Pebble</p>
    <p style="margin-top:8px">${Math.round(right / 5 / (ROUND / 60))} wpm, ${S.keys ? Math.round((100 * right) / S.keys) : 0}% right</p>`);
}

/* ---------- The lie of the land: a grid a little out of true, a river, a
   lane, and where each thing stands. M turns a place on the map into a
   place on the stage. */
let L = null;
const curve = (pts, n = 14) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; for (let s = 0; s < n; s++) { const t = s / n; o.push([0, 1].map((a) => 0.5 * (2 * p[1][a] + (p[2][a] - p[0][a]) * t + (2 * p[0][a] - 5 * p[1][a] + 4 * p[2][a] - p[3][a]) * t * t + (3 * p[1][a] - p[0][a] - 3 * p[2][a] + p[3][a]) * t * t * t))); } } o.push(pts.at(-1)); return o; };
function lie(w, h) {
  const tall = h > w, m = Math.max(7, Math.min(w, h) * 0.026), cw = (w - m * 2) / (tall ? R : C), ch = (h - m * 2) / (tall ? C : R), u = Math.min(cw, ch), r = rng(S.seed * 131 + 9);
  const M = (x, y) => (tall ? [m + (R - y) * cw, m + (C - x) * ch] : [m + x * cw, m + y * ch]);
  const F = (pts) => curve(pts.map(([x, y]) => M(S.fu ? C - x : x, S.fv ? R - y : y)));
  const V = []; for (let y = 0; y <= R; y++) for (let x = 0; x <= C; x++) { const [a, b] = M(x, y), ex = x === 0 || x === C, ey = y === 0 || y === R, j = u * 0.13; const dx = (r() - 0.5) * j, dy = (r() - 0.5) * j; V.push(ex || ey ? [a + dx * 0.3, b + dy * 0.3] : [a + dx, b + dy]); }
  const v = (x, y) => V[y * (C + 1) + x];
  const edge = (a, b, bend) => { const nx = -(b[1] - a[1]), ny = b[0] - a[0], q = [(a[0] + b[0]) / 2 + nx * bend, (a[1] + b[1]) / 2 + ny * bend], o = []; for (let s = 0; s <= 8; s++) { const t = s / 8, k = 1 - t; o.push([k * k * a[0] + 2 * k * t * q[0] + t * t * b[0], k * k * a[1] + 2 * k * t * q[1] + t * t * b[1]]); } return o; };
  const H = {}, W = {};
  for (let y = 0; y <= R; y++) for (let x = 0; x < C; x++) H[x + "," + y] = edge(v(x, y), v(x + 1, y), (r() - 0.5) * (y % R ? 0.1 : 0.02));
  for (let y = 0; y < R; y++) for (let x = 0; x <= C; x++) W[x + "," + y] = edge(v(x, y), v(x, y + 1), (r() - 0.5) * (x % C ? 0.1 : 0.02));
  const cells = []; for (let i = 0; i < N; i++) {
    const x = i % C, y = (i / C) | 0, sides = [H[x + "," + y], W[x + 1 + "," + y], [...H[x + "," + (y + 1)]].reverse(), [...W[x + "," + y]].reverse()], poly = sides.flat();
    const p = new Path2D(); poly.forEach(([a, b], n) => (n ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath();
    const [cx, cy] = M(x + 0.5, y + 0.5); cells.push({ cx, cy, path: p, poly, sides, by: [y ? i - C : -1, x < C - 1 ? i + 1 : -1, y < R - 1 ? i + C : -1, x ? i - 1 : -1] });
  }
  return { w, h, m, cw, ch, u, tall, M, cells, H, W, size: cw < 100 ? 13 : 17,
    river: F([[2.25, -0.4], [1.95, 0.5], [2.04, 1.5], [2.5, 2.5], [2.9, 3.4], [2.72, 4.3], [3.05, 5.4]]),
    lanes: [F([[-0.4, 2.8], [1, 2.66], [2.05, 2.5], [2.5, 2.5], [2.95, 2.5], [3.5, 2.44], [4.5, 2.6], [5.6, 2.36], [7.4, 2.2]]), F([[3.4, 2.44], [3.62, 2.05], [3.5, 1.6]]), F([[3.5, 2.44], [3.4, 2.95], [3.5, 3.4]])] };
}

/* ---------- The ground, painted once for a size, a theme, and a map. The
   sun and the moon stand at the upper left, so every shadow falls down and
   to the right. */
const SH = [0.75, 0.55];
let Nt = (k) => k;
const night = (k) => { const v = [1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16)), a = [0.43, 0.51, 0.66], b = [4, 11, 32]; return "#" + v.map((x, i) => Math.min(255, Math.round(x * a[i] + b[i])).toString(16).padStart(2, "0")).join(""); };
const shade = () => alpha("#10183a", dark() ? 0.45 : 0.3);
const trace = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
const disc = (c, x, y, a, k, b = a) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
function tree(c, x, y, s, k, fruit = null) {
  disc(c, x + s * SH[0], y + s * SH[1], s, shade(), s * 0.9); disc(c, x, y, s, Nt(mix(k, "#12301c", 0.38)));
  disc(c, x - s * 0.13, y - s * 0.13, s * 0.8, Nt(k)); disc(c, x - s * 0.32, y - s * 0.34, s * 0.4, Nt(mix(k, "#f4ee9a", 0.42)));
  if (fruit) for (const [a, b] of [[0.3, 0.1], [-0.1, 0.45], [0.05, -0.2], [-0.5, 0.15]]) disc(c, x + a * s, y + b * s, Math.max(0.8, s * 0.13), Nt(fruit));
}
const CROPS = ["wheat", "pasture", "plowed", "orchard", "clover", "hay"];
const BASE = { wheat: "#dfb850", pasture: "#97b957", plowed: "#a87a50", orchard: "#a9c06a", clover: "#74a35c", hay: "#d3c07a" };
function sow(r) { const o = []; for (let i = 0; i < N; i++) { const bad = [i % C ? o[i - 1] : 0, o[i - C], i % C < C - 1 ? o[i - C + 1] : 0], ok = CROPS.filter((k) => !bad.includes(k)); o.push(S.special[i] || HOMES.includes(i) ? (bad.includes("pasture") ? "clover" : "pasture") : ok[(r() * ok.length) | 0]); } return o; }
function patch(c, cell, kind, r, bare) {
  const { cw, ch, u } = L, { cx, cy } = cell, base = mix(BASE[kind], r() < 0.5 ? "#fff2c0" : "#4c5a2c", r() * 0.16);
  c.save(); c.clip(cell.path);
  const g = c.createLinearGradient(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2); g.addColorStop(0, Nt(mix(base, "#fff3c4", 0.16))); g.addColorStop(1, Nt(mix(base, "#5a4a2a", 0.14))); c.fillStyle = g; c.fillRect(cx - cw, cy - ch, cw * 2, ch * 2);
  for (let i = 0; i < 5; i++) { const x = cx + (r() - 0.5) * cw, y = cy + (r() - 0.5) * ch; disc(c, x, y, u * (0.12 + r() * 0.2), alpha(Nt(r() < 0.5 ? "#fff0b0" : "#4a5a30"), 0.09), u * (0.08 + r() * 0.12)); }
  const rad = Math.hypot(cw, ch) / 2 + 4, turn = (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.5, gap = Math.max(4, u * 0.062);
  const rows = (fn, step = gap) => { c.save(); c.translate(cx, cy); c.rotate(turn); for (let y = -rad; y < rad; y += step) fn(y); c.restore(); };
  const line = (y, k, lw, wob = 0) => { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); for (let x = -rad; x <= rad; x += 8) c.lineTo(x, y + Math.sin(x * 0.08 + y) * wob); c.stroke(); };
  const spot = (fn, n) => { for (let i = 0; i < n; i++) fn(cx + (r() - 0.5) * cw * 1.05, cy + (r() - 0.5) * ch * 1.05); };
  if (kind === "wheat") { rows((y) => { line(y, Nt(mix(base, "#8a5c14", 0.4)), 1.4, 0.7); c.fillStyle = Nt(mix(base, "#fff4b8", 0.6)); for (let x = -rad + r() * 5; x < rad; x += 4 + r() * 3) c.fillRect(x, y - gap * 0.5, 1.8, 1.8); }); rows((y) => { line(y, alpha(Nt("#8a6526"), 0.5), 1.6); line(y + gap * 1.1, alpha(Nt("#8a6526"), 0.5), 1.6); }, gap * 7); }
  if (kind === "plowed") rows((y) => { line(y, Nt(mix(base, "#43260f", 0.5)), gap * 0.42, 0.8); line(y + gap * 0.42, Nt(mix(base, "#f3cf9c", 0.35)), gap * 0.2, 0.8); });
  if (kind === "hay") rows((y) => line(y, alpha(Nt("#9b8440"), 0.45), 1, 0.5), gap * 1.3);
  if (kind === "clover") spot((x, y) => disc(c, x, y, 1.3, Nt(r() < 0.6 ? "#f2dfe6" : "#dd9ab4")), (cw * ch) / 70);
  if (kind === "pasture" || kind === "clover" || kind === "orchard") { c.strokeStyle = alpha(Nt("#4c6b2c"), 0.55); c.lineWidth = 1; spot((x, y) => { c.beginPath(); c.moveTo(x - 1.6, y - 2.4); c.lineTo(x, y); c.lineTo(x + 1.6, y - 2.4); c.stroke(); }, (cw * ch) / 260); }
  /* What stands in a field keeps to its sides, so that a word may lie across the middle. */
  if (!bare) {
    if (kind === "orchard") { const s = u * 0.078, nx = Math.round(cw / (s * 3.1)); for (let y = 0; y < 4; y++) for (let x = 0; x < nx; x++) tree(c, cx + ((x + 0.5) / nx - 0.5) * cw * 0.88 + (r() - 0.5) * 2, cy + ((y + 0.5) / 4 - 0.5) * ch * 0.86 + (r() - 0.5) * 2, s * (0.9 + r() * 0.2), "#5f963f", "#d8452e"); }
    if (kind === "hay") for (const [a, b] of [[-0.3, 0.3], [0.05, -0.31], [0.32, -0.24], [0.3, 0.31], [-0.06, 0.34]]) { const x = cx + a * cw + (r() - 0.5) * 6, y = cy + b * ch, s = u * 0.062; disc(c, x + s * 0.9, y + s * 0.7, s * 1.2, shade(), s * 0.8); c.fillStyle = Nt("#b98f3a"); c.fillRect(x - s, y - s * 0.8, s * 2, s * 1.6); disc(c, x - s, y, s * 0.45, Nt("#f3dc93"), s * 0.8); disc(c, x + s, y, s * 0.4, Nt("#a87f30"), s * 0.8); }
    if (kind === "pasture") for (let i = 0; i < 6; i++) { const s = Math.max(2.6, u * 0.036), x = cx + (0.02 + r() * 0.4) * cw * (i % 2 ? 1 : -0.7), y = cy + (i % 3 ? 0.24 + r() * 0.16 : -0.3 - r() * 0.08) * ch, d = r() < 0.5 ? 1 : -1; disc(c, x + s * 0.6, y + s * 0.6, s * 1.3, shade(), s * 0.8); disc(c, x, y, s * 1.25, dark() ? "#aab4cc" : "#fbf6e8", s * 0.88); disc(c, x + d * s * 1.25, y - s * 0.1, s * 0.48, dark() ? "#1a2036" : "#3a3530"); }
  }
  c.restore();
}
function clearOf(x, y, d) { for (const [a, b] of L.river) if (Math.hypot(a - x, b - y) < d * 1.5) return false; for (const l of L.lanes) for (const [a, b] of l) if (Math.hypot(a - x, b - y) < d) return false; return true; }
function hedge(c, pts, r, wall) {
  const s = Math.max(2.6, L.u * 0.036), bits = [];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [x, y] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / (s * (wall ? 1.7 : 1.25)))); for (let q = 0; q < n; q++) { const t = q / n, px = lerp(a, x, t), py = lerp(b, y, t); if (clearOf(px, py, L.u * 0.09)) bits.push([px + (r() - 0.5) * s * 0.4, py + (r() - 0.5) * s * 0.4, s * (0.85 + r() * 0.4), r()]); } }
  for (const [x, y, q] of bits) disc(c, x + q * 0.9, y + q * 0.8, q, shade());
  if (wall) { for (const [x, y, q, v] of bits) { c.fillStyle = Nt(mix("#a29a8a", "#6f6a62", v)); c.fillRect(x - q * 0.9, y - q * 0.62, q * 1.8, q * 1.3); c.fillStyle = Nt("#d6cfbd"); c.fillRect(x - q * 0.9, y - q * 0.62, q * 1.7, q * 0.45); } return; }
  for (const [x, y, q] of bits) disc(c, x, y, q, Nt("#2f5a2c")); for (const [x, y, q, v] of bits) disc(c, x - q * 0.2, y - q * 0.25, q * 0.66, Nt(mix("#4f8238", "#7ba544", v)));
  for (const [x, y, q, v] of bits) if (v > 0.93) tree(c, x, y, q * 2.1, "#4f8a3c");
}
/* A house of a front, a roof, and a shadow: x, y is the middle of its foot. */
function house(c, x, y, w, h, roof, wall, { door = "#5a3b22", win = 0, barn = false } = {}) {
  c.fillStyle = shade(); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2 + h * 0.8, y + h * 0.42); c.lineTo(x - w / 2 + h * 0.8, y + h * 0.42); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y - h * 0.5); c.lineTo(x + w / 2 + h * 0.8, y + h * 0.42); c.closePath(); c.fill();
  c.fillStyle = Nt(wall); c.fillRect(x - w / 2, y - h * 0.5, w, h * 0.5); c.fillStyle = Nt(mix(wall, "#3a2a1a", 0.3)); c.fillRect(x + w * 0.3, y - h * 0.5, w * 0.2, h * 0.5);
  c.fillStyle = Nt(roof); c.beginPath(); c.moveTo(x - w * 0.57, y - h * 0.44); c.lineTo(x - w * 0.44, y - h); c.lineTo(x + w * 0.44, y - h); c.lineTo(x + w * 0.57, y - h * 0.44); c.closePath(); c.fill();
  c.strokeStyle = alpha(Nt(mix(roof, "#1a0a06", 0.5)), 0.6); c.lineWidth = 1; for (let i = 1; i < 4; i++) { const yy = y - h + h * 0.14 * i; c.beginPath(); c.moveTo(x - w * (0.44 + 0.032 * i), yy); c.lineTo(x + w * (0.44 + 0.032 * i), yy); c.stroke(); }
  c.fillStyle = Nt(mix(roof, "#ffe6b0", 0.4)); c.fillRect(x - w * 0.44, y - h, w * 0.88, Math.max(1.2, h * 0.05));
  const dw = w * (barn ? 0.3 : 0.15), dh = h * (barn ? 0.4 : 0.32); c.fillStyle = Nt(door); c.fillRect(x - dw / 2, y - dh, dw, dh);
  if (barn) { c.strokeStyle = Nt("#f3ead6"); c.lineWidth = Math.max(1, h * 0.035); c.strokeRect(x - dw / 2, y - dh, dw, dh); c.beginPath(); c.moveTo(x - dw / 2, y - dh); c.lineTo(x + dw / 2, y); c.moveTo(x + dw / 2, y - dh); c.lineTo(x - dw / 2, y); c.stroke(); }
  for (let i = 0; i < win; i++) { const a = x + (i ? 1 : -1) * w * 0.31, b = y - h * 0.33, s = Math.max(2, h * 0.14); lamp(c, a, b, s); }
}
function lamp(c, x, y, s) { if (dark()) { const g = c.createRadialGradient(x, y, 0, x, y, s * 5); g.addColorStop(0, "rgba(255,196,104,0.5)"); g.addColorStop(1, "rgba(255,196,104,0)"); c.fillStyle = g; c.fillRect(x - s * 5, y - s * 5, s * 10, s * 10); } c.fillStyle = dark() ? "#ffd787" : "#4a5a68"; c.fillRect(x - s / 2, y - s / 2, s, s); }
const hub = (cell) => [cell.cx + L.u * 0.08, cell.cy - L.u * 0.25];
function mill(c, cell) {
  const { u } = L, x = cell.cx + u * 0.08, y = cell.cy + u * 0.12, h = u * 0.42;
  c.fillStyle = shade(); c.beginPath(); c.moveTo(x - h * 0.3, y); c.lineTo(x + h * 0.3, y - h * 0.1); c.lineTo(x + h * 1.25, y + h * 0.42); c.lineTo(x + h * 0.95, y + h * 0.62); c.closePath(); c.fill();
  const g = c.createLinearGradient(x - h * 0.34, 0, x + h * 0.34, 0); g.addColorStop(0, Nt("#fff6df")); g.addColorStop(0.55, Nt("#e6d8b8")); g.addColorStop(1, Nt("#a8946f")); c.fillStyle = g;
  c.beginPath(); c.moveTo(x - h * 0.36, y); c.lineTo(x - h * 0.22, y - h * 0.8); c.lineTo(x + h * 0.22, y - h * 0.8); c.lineTo(x + h * 0.36, y); c.closePath(); c.fill();
  c.fillStyle = Nt("#7c4630"); c.beginPath(); c.moveTo(x - h * 0.28, y - h * 0.78); c.quadraticCurveTo(x, y - h * 1.32, x + h * 0.28, y - h * 0.78); c.closePath(); c.fill();
  c.fillStyle = Nt("#5a3b22"); c.fillRect(x - h * 0.08, y - h * 0.24, h * 0.16, h * 0.24); lamp(c, x + h * 0.02, y - h * 0.45, Math.max(2, h * 0.11));
}
function sails(c, t) {
  for (const i in S.special) if (S.special[i] === "mill") {
    const [x, y] = hub(L.cells[i]), s = L.u * 0.27; c.save(); c.translate(x, y); c.rotate(0.5 + t * 0.55);
    for (let q = 0; q < 4; q++) { c.rotate(Math.PI / 2); c.fillStyle = alpha(Nt("#fffaf0"), 0.92); c.fillRect(s * 0.18, 0, s * 0.82, s * 0.24); c.strokeStyle = Nt("#5a3b22"); c.lineWidth = Math.max(1, s * 0.05); c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.stroke(); c.lineWidth = 0.8; c.strokeRect(s * 0.18, 0, s * 0.82, s * 0.24); for (let a = 1; a < 4; a++) { c.beginPath(); c.moveTo(s * (0.18 + a * 0.205), 0); c.lineTo(s * (0.18 + a * 0.205), s * 0.24); c.stroke(); } }
    c.restore(); disc(c, x, y, Math.max(1.6, s * 0.08), Nt("#5a3b22"));
  }
}
function well(c, cell) {
  const { u } = L, x = cell.cx + u * 0.06, y = cell.cy - u * 0.1, r = rng(5);
  disc(c, x + 2, y + 3, u * 0.35, shade(), u * 0.27); disc(c, x, y, u * 0.35, Nt("#c9bb9d"), u * 0.27);
  for (let i = 0; i < 44; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 0.32; disc(c, x + Math.cos(a) * q * u, y + Math.sin(a) * q * u * 0.76, u * 0.026, Nt(r() < 0.5 ? "#e2d7bd" : "#aa9c80"), u * 0.018); }
  const s = u * 0.13, b = y + s * 0.7; disc(c, x + s * 1.3, b + s * 0.7, s * 1.5, shade(), s * 0.6);
  c.fillStyle = Nt("#8d8678"); c.fillRect(x - s, b - s * 0.7, s * 2, s * 0.9); disc(c, x, b + s * 0.2, s, Nt("#8d8678"), s * 0.42); disc(c, x, b - s * 0.7, s, Nt("#cfc7b4"), s * 0.42); disc(c, x, b - s * 0.7, s * 0.7, dark() ? "#0c1430" : "#2c4a5c", s * 0.27);
  c.fillStyle = Nt("#5a3b22"); c.fillRect(x - s * 1.02, b - s * 2.2, s * 0.17, s * 1.6); c.fillRect(x + s * 0.85, b - s * 2.2, s * 0.17, s * 1.6); c.fillRect(x - s * 0.06, b - s * 2, s * 0.12, s * 1.1);
  c.fillStyle = Nt("#a8442f"); c.beginPath(); c.moveTo(x - s * 1.4, b - s * 2); c.lineTo(x - s, b - s * 2.9); c.lineTo(x + s, b - s * 2.9); c.lineTo(x + s * 1.4, b - s * 2); c.closePath(); c.fill(); c.fillStyle = Nt("#e08a62"); c.fillRect(x - s, b - s * 2.9, s * 2, Math.max(1, s * 0.16));
}
function bridge(c, cell) {
  const { u } = L, l = L.lanes[0], a = l[28], b = l[56], w = u * 0.17, len = u * 0.34;
  c.save(); c.translate(cell.cx, cell.cy); c.fillStyle = shade(); const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  c.save(); c.translate(u * 0.05, u * 0.05); c.rotate(an); c.fillRect(-len, -w, len * 2, w * 2); c.restore();
  c.rotate(an); c.fillStyle = Nt("#cbbfa5"); c.beginPath(); c.moveTo(-len, -w * 1.25); c.quadraticCurveTo(0, -w * 0.75, len, -w * 1.25); c.lineTo(len, w * 1.25); c.quadraticCurveTo(0, w * 0.75, -len, w * 1.25); c.closePath(); c.fill();
  c.strokeStyle = alpha(Nt("#8a7d64"), 0.6); c.lineWidth = 1; for (let x = -len + 4; x < len; x += u * 0.05) { c.beginPath(); c.moveTo(x, -w * 0.75); c.lineTo(x, w * 0.75); c.stroke(); }
  for (const d of [-1, 1]) for (const [k, lw, o] of [["#6f675a", u * 0.05, 0], ["#efe6cf", u * 0.024, -u * 0.012]]) { c.strokeStyle = Nt(k); c.lineWidth = lw; c.beginPath(); c.moveTo(-len, d * w * 1.25 + o); c.quadraticCurveTo(0, d * w * 0.75 + o, len, d * w * 1.25 + o); c.stroke(); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) { disc(c, x * len, y * w * 1.28, u * 0.045, Nt("#8a8272")); disc(c, x * len - 0.6, y * w * 1.28 - 0.8, u * 0.028, Nt("#efe6cf")); }
  c.restore();
}
function ground(k) {
  const cv = document.createElement("canvas"); cv.width = Math.round(L.w * k); cv.height = Math.round(L.h * k); const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = c.lineCap = "round";
  const { w, h, u, m } = L, D = dark(), r = rng(S.seed * 53 + 1); Nt = D ? night : (x) => x;
  c.fillStyle = Nt("#567a3c"); c.fillRect(0, 0, w, h); const crops = sow(r);
  L.cells.forEach((cell, i) => patch(c, cell, crops[i], r, S.special[i] || HOMES.includes(i)));
  for (const l of L.lanes) { c.strokeStyle = Nt("#a88d5c"); c.lineWidth = u * 0.1; trace(c, l); c.stroke(); c.strokeStyle = Nt("#ead9ae"); c.lineWidth = u * 0.075; trace(c, l); c.stroke(); c.strokeStyle = alpha(Nt("#a99058"), 0.7); c.lineWidth = u * 0.014; c.setLineDash([u * 0.07, u * 0.05]); trace(c, l); c.stroke(); c.setLineDash([]); }
  for (const [x, lw] of [["#5d7d3c", 0.27], ["#d9c88e", 0.225], [D ? "" : "#3f86a4", 0.185], [D ? "" : "#5fa9c0", 0.12]]) { c.strokeStyle = x ? Nt(x) : lw > 0.15 ? "#7f94bd" : "#b9c9e4"; c.lineWidth = u * lw; trace(c, L.river); c.stroke(); }
  for (const e of Object.values(L.H)) hedge(c, e, r, r() < 0.3); for (const e of Object.values(L.W)) hedge(c, e, r, r() < 0.3);
  /* Trees round the edge of the map, and a few on the river's banks. */
  for (let i = 0; i < (w + h) / 9; i++) { const s = i % 4, a = r(), q = m * (0.55 + r() * 0.5), x = s === 0 ? a * w : s === 1 ? a * w : s === 2 ? 0 : w, y = s === 0 ? 0 : s === 1 ? h : a * h; if (clearOf(x, y, u * 0.12)) tree(c, x, y, q, r() < 0.5 ? "#4f8a3c" : "#6b9a45"); }
  for (let i = 5; i < L.river.length - 4; i += 9) { const [x, y] = L.river[i], d = i % 2 ? 1 : -1, a = L.river[i + 1], n = Math.hypot(a[0] - x, a[1] - y) || 1, X = x - ((a[1] - y) / n) * d * u * 0.2, Y = y + ((a[0] - x) / n) * d * u * 0.2; if (L.cells.every((q) => Math.hypot(q.cx - X, q.cy - Y) > u * 0.36)) tree(c, X, Y, u * 0.07, "#86ab58"); }
  L.cells.forEach((cell, i) => {
    const { cx, cy } = cell, s = S.special[i];
    if (HOMES.includes(i)) { tree(c, cx + u * 0.36, cy - u * 0.1, u * 0.085, "#5c913f"); house(c, cx + u * 0.08, cy + u * 0.14, u * 0.42, u * 0.38, "#b98a4a", "#f3e8cf", { win: 2 }); c.fillStyle = Nt("#9a5a44"); c.fillRect(cx + u * 0.18, cy - u * 0.31, u * 0.05, u * 0.12); tree(c, cx - u * 0.2, cy + u * 0.27, u * 0.06, "#6da24a", "#d8452e"); }
    if (s === "barn") { house(c, cx + u * 0.06, cy + u * 0.09, u * 0.62, u * 0.52, "#c23b28", "#a5553c", { barn: true, door: "#6f2c1f" }); lamp(c, cx + u * 0.06, cy - u * 0.145, Math.max(2, u * 0.05)); }
    if (s === "mill") mill(c, cell); if (s === "well") well(c, cell); if (s === "bridge") bridge(c, cell);
  });
  /* The light of the hour lies over all of it. */
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, D ? "rgba(190,210,255,0.16)" : "rgba(255,226,140,0.26)"); g.addColorStop(0.5, "rgba(255,226,140,0)"); g.addColorStop(1, D ? "rgba(4,8,30,0.35)" : "rgba(70,40,80,0.2)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  return cv;
}
/* Whose land: a light tint, and a line inside the edge of it. Yours is a
   broad pale line edged in ink, so that it is known without its color. */
function holdings(k) {
  const cv = document.createElement("canvas"); cv.width = Math.round(L.w * k); cv.height = Math.round(L.h * k); const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; const D = dark(), z = L.cw < 100 ? 0.72 : 1;
  L.cells.forEach((cell, i) => {
    const p = S.own[i]; if (p < 0) return; c.save(); c.clip(cell.path);
    c.fillStyle = p ? alpha(mix(WHO[p].k, "#ffffff", D ? 0.25 : 0), D ? 0.32 : 0.25) : alpha(PAPER, D ? 0.17 : 0.28); c.fill(cell.path);
    const out = cell.sides.filter((_, s) => cell.by[s] < 0 || S.own[cell.by[s]] !== p);
    for (const [col, lw] of p ? [[mix(WHO[p].k, "#ffffff", D ? 0.3 : 0), 7 * z]] : [[INK, 15 * z], [PAPER, 10.5 * z]]) { c.strokeStyle = col; c.lineWidth = lw; for (const s of out) { trace(c, s); c.stroke(); } }
    c.restore();
  });
  return cv;
}
function shape(c, x, y, s, kind) { c.beginPath(); if (kind === "circle") c.arc(x, y, s, 0, TAU); else if (kind === "square") c.rect(x - s * 0.88, y - s * 0.88, s * 1.76, s * 1.76); else if (kind === "triangle") { c.moveTo(x, y - s * 1.1); c.lineTo(x + s * 1.12, y + s * 0.85); c.lineTo(x - s * 1.12, y + s * 0.85); c.closePath(); } else { c.moveTo(x, y - s * 1.25); c.lineTo(x + s * 1.2, y); c.lineTo(x, y + s * 1.25); c.lineTo(x - s * 1.2, y); c.closePath(); } c.fill(); }
function banner(c, cell, p, up, t) {
  const s = L.cw < 100 ? 0.82 : 1.15, x = cell.cx - L.cw / 2 + 9 * s, top = cell.cy - L.ch / 2 + 8 * s, foot = top + 25 * s, y = lerp(foot - 13 * s, top, up), fw = 20 * s, fh = 14.5 * s, f = (a) => Math.sin(t * 2.2 + a * 3 + cell.cx) * 1.1 * s * a;
  c.strokeStyle = shade(); c.lineWidth = 2.4 * s; c.beginPath(); c.moveTo(x, foot); c.lineTo(x + 14 * s, foot + 8 * s); c.stroke();
  c.strokeStyle = PAPER; c.lineWidth = 3.6 * s; c.beginPath(); c.moveTo(x, foot); c.lineTo(x, top - 2 * s); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.7 * s; c.stroke();
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + fw / 2, y + f(0.5), x + fw, y + f(1)); c.lineTo(x + fw, y + fh + f(1)); c.quadraticCurveTo(x + fw / 2, y + fh + f(0.5), x, y + fh); c.closePath(); c.fillStyle = WHO[p].k; c.fill(); c.strokeStyle = PAPER; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = PAPER; shape(c, x + fw / 2, y + fh / 2 + f(0.5), 4.3 * s, WHO[p].mark);
}
/* A fence stands round a field just taken; its posts go one by one. */
function fence(c, cell, left) {
  const pts = cell.poly.map(([x, y]) => [lerp(cell.cx, x, 0.86), lerp(cell.cy, y, 0.82)]).filter((_, i) => i % 9 !== 8 && i % 2 === 0), n = Math.ceil(pts.length * left), s = L.cw < 100 ? 0.75 : 1.1;
  for (const [k, a] of [[INK, 1.4], [PAPER, 0]]) {
    c.strokeStyle = k; c.fillStyle = k; c.lineWidth = 1.5 * s + a;
    for (let i = 0; i < n; i++) { const [x, y] = pts[i], q = pts[(i + 1) % pts.length]; if (i < n - 1 || left > 0.97) for (const d of [2, 5]) { c.beginPath(); c.moveTo(x, y - d * s); c.lineTo(q[0], q[1] - d * s); c.stroke(); } c.fillRect(x - 1.3 * s - a / 2, y - 7.5 * s - a / 2, 2.6 * s + a, 8.5 * s + a); }
  }
}

/* ---------- Every frame. */
let key = "", base = null, hold = null, holdKey = "";
function paint(c, w, h, t) {
  if (hook.state === "play") { const at = (performance.now() - T0) / 1000; S.step(Math.min(at, ROUND)); tell(); if (at >= ROUND) finish(); }
  const D = dark(), mv = !still(), k = c.getTransform().a, id = [w, h, k, D, S.seed].join();
  if (id !== key) { key = id; holdKey = ""; L = lie(w, h); base = ground(k); }
  if (holdKey !== S.ver + "," + S.own) { holdKey = S.ver + "," + S.own; hold = holdings(k); }
  const { u, cw, ch, cells } = L, at = mv ? t : 0, now = S.t;
  c.lineJoin = c.lineCap = "round"; c.drawImage(base, 0, 0, w, h);
  /* Light on the river, going down with the water. */
  for (let i = 0; i < 26; i++) { const n = L.river.length - 3, f = (i / 26 * n + at * 1.6) % n, a = f | 0, [x, y] = L.river[a], q = L.river[a + 2], o = Math.sin(i * 2.4) * u * 0.055; if (Math.hypot(x - bx(), y - by()) < u * 0.26) continue; const len = Math.hypot(q[0] - x, q[1] - y) || 1, nx = -(q[1] - y) / len * o, ny = (q[0] - x) / len * o; c.strokeStyle = alpha("#ffffff", (D ? 0.75 : 0.55) * Math.sin((f / n) * Math.PI)); c.lineWidth = Math.max(1, u * 0.014); c.beginPath(); c.moveTo(x + nx, y + ny); c.lineTo(lerp(x, q[0], 0.8) + nx, lerp(y, q[1], 0.8) + ny); c.stroke(); }
  c.drawImage(hold, 0, 0, w, h); sails(c, at);
  /* Smoke from the four houses, thin, on the one wind. */
  for (const i of HOMES) { const { cx, cy } = cells[i]; for (let q = 0; q < 5; q++) { const f = (q / 5 + at * 0.09) % 1; disc(c, cx + u * (0.205 + f * 0.24), cy - u * (0.32 + f * 0.14), u * (0.016 + f * 0.04), alpha(D ? "#a9b6d6" : "#ffffff", 0.42 * (1 - f))); } }
  /* Shadows of clouds. */
  for (let i = 0; i < 3; i++) { const R0 = Math.max(w, h) * (0.15 + i * 0.03), x = ((i * 0.37 + 0.1) * (w + R0 * 3) + at * (9 + i * 3)) % (w + R0 * 3) - R0 * 1.5, y = h * (0.2 + i * 0.3); c.save(); c.translate(x, y); c.scale(1, 0.55); for (const [a, b, q] of [[0, 0, 1], [0.6, 0.3, 0.7], [-0.6, 0.25, 0.65]]) { const g = c.createRadialGradient(a * R0, b * R0, R0 * q * 0.3, a * R0, b * R0, R0 * q); g.addColorStop(0, alpha("#0c1638", D ? 0.2 : 0.12)); g.addColorStop(1, alpha("#0c1638", 0)); c.fillStyle = g; c.fillRect(a * R0 - R0, b * R0 - R0, R0 * 2, R0 * 2); } c.restore(); }
  cells.forEach((cell, i) => { if (S.fence[i] > now && hook.state === "play") fence(c, cell, (S.fence[i] - now) / FENCE); });
  cells.forEach((cell, i) => {
    if (S.own[i] < 0) return; const ago = hook.state === "play" ? now - S.took[i] : 9, up = mv ? ease(clamp(ago / 0.45)) : 1;
    if (mv && ago < 0.7) { const f = ago / 0.7; c.lineWidth = lerp(5, 1, f); c.strokeStyle = alpha(PAPER, 0.9 * (1 - f)); c.beginPath(); c.arc(cell.cx, cell.cy, u * (0.2 + f * 0.75), 0, TAU); c.stroke(); }
    banner(c, cell, S.own[i], up, at);
  });
  /* What each pacer is after, and how far it has come. */
  if (hook.state === "play") cells.forEach((cell, i) => {
    const on = S.pacers.filter((q) => q.i === i); if (!on.length) return; const s = cw < 100 ? 0.85 : 1.2, all = cw * 0.84, one = all / on.length;
    on.forEach((q, n) => { const x = cell.cx - all / 2 + n * one, y = cell.cy + ch / 2 - 10 * s, len = one - 3, f = clamp((now - q.t0) / (q.t1 - q.t0)); c.fillStyle = PAPER; c.beginPath(); c.roundRect(x - 1.5, y - 5.5 * s, len + 3, 11 * s, 4); c.fill(); c.fillStyle = WHO[q.p].k; c.beginPath(); c.roundRect(x, y - 4.2 * s, 11 * s, 8.4 * s, 2.5); c.fill(); c.fillRect(x + 12 * s, y - 1.8 * s, Math.max(0, len - 13 * s) * f, 3.6 * s); c.strokeStyle = WHO[q.p].k; c.lineWidth = 0.8; c.strokeRect(x + 12 * s, y - 1.8 * s, Math.max(1, len - 13 * s), 3.6 * s); c.fillStyle = PAPER; shape(c, x + 5.5 * s, y, 2.7 * s, WHO[q.p].mark); });
  });
  /* Three birds, now and then. */
  if (mv) { const f = (t % 26) / 15; if (f < 1) for (let i = 0; i < 3; i++) { const x = lerp(-40, w + 60, f) - i * u * 0.2, y = h * (0.72 - f * 0.5) + (i % 2 ? 1 : i ? -1 : 0) * u * 0.12, s = u * 0.075, a = Math.sin(t * 7 + i) * 0.5; for (const [k2, ox, oy] of [[shade(), u * 0.2, u * 0.26], [D ? "#cdd7ee" : "#fffdf5", 0, 0]]) { c.strokeStyle = k2; c.lineWidth = Math.max(1.4, s * 0.26); c.beginPath(); c.moveTo(x + ox - s * 0.5, y + oy - s); c.quadraticCurveTo(x + ox + s * 0.4, y + oy - s * (0.5 + a), x + ox + s * 0.3, y + oy); c.quadraticCurveTo(x + ox + s * 0.4, y + oy + s * (0.5 + a), x + ox - s * 0.5, y + oy + s); c.stroke(); } } }
  if (hook.state === "play") words(c, w, h);
}
const spanOf = () => L.cells[Object.keys(S.special).find((i) => S.special[i] === "bridge")], bx = () => spanOf().cx, by = () => spanOf().cy;
/* The plates: the middle of the field, moved up or down only if two would
   meet, and the one in hand on top. */
function words(c, w, h) {
  const size = L.size, pad = size < 15 ? 6 : 8, H = size + pad * 1.5, put = [];
  c.font = `600 ${size}px ui-monospace, 'SF Mono', Menlo, Consolas, monospace`;
  for (const q of S.plates) {
    const cell = L.cells[q.i], W = c.measureText(q.word).width + pad * 2, sp = S.special[q.i], x = clamp(cell.cx, W / 2 + 4, w - W / 2 - (sp ? 16 : 4)), y0 = cell.cy + (sp ? L.u * (size < 15 ? 0.12 : 0.21) : 0);
    put.push({ q, x, sp, y: y0 + (q === S.hot && q.dy ? q.dy : 0), y0, x0: x - W / 2 - 2, x1: x + W / 2 + (sp ? 14 : 2), up: H / 2 + (sp ? 9 : 2), dn: H / 2 + 4 });
  }
  /* Two that meet each give half the way, so that both stay in their own
     fields; the one in hand holds still. */
  for (let n = 0; n < 40; n++) {
    let met = false;
    for (let i = 0; i < put.length; i++) for (let j = i + 1; j < put.length; j++) {
      let a = put[i], b = put[j]; if (a.x0 >= b.x1 || a.x1 <= b.x0) continue; if (b.y < a.y) [a, b] = [b, a];
      const over = a.y + a.dn - (b.y - b.up); if (over <= 0.1) continue; met = true;
      const fa = a.q === S.hot ? 0 : b.q === S.hot ? 1 : 0.5; a.y -= over * fa; b.y += over * (1 - fa);
    }
    for (const p of put) p.y = clamp(p.y, p.up + 3, h - p.dn - 3);
    if (!met) break;
  }
  for (const p of put) p.q.dy = p.y - p.y0;
  S.boxes = put.map((p) => ({ x0: p.x0, x1: p.x1, y0: p.y - p.up, y1: p.y + p.dn })); put.sort((a, b) => (a.q === S.hot) - (b.q === S.hot));
  for (const { q, x, y, sp } of put) plate(c, x, y, q.word, { done: q.done, size, pad, hot: q === S.hot, wrong: q.wrong, ink: INK, paper: PAPER, dim: "#6d7179", mark: sp ? "3" : "" });
}

stage(ui.canvas, paint);
keys(onKey); board(ui.kb, onKey);
ui.onStart(fresh); tell();
