/* The three moving scenes of the board: a rope, a fire, and three cars.
   A DESIGN BOARD'S SOURCE (plans/gorilla-body.md). Nothing on the site uses it.

   Every figure is the rig's own, redrawn only when its pose has changed
   enough to see; everything else moves by transform. One frame loop serves
   the page, and it rests for scenes out of view and for a hidden tab. */
import { whole } from "./live.mjs";
import { BUILDS, KINDS, ofKind, paint } from "./rig.mjs";

const NS = "http://www.w3.org/2000/svg";
const W = 960, H = 420, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mixNum = (a, b, t) => a + (b - a) * t;
const n1 = (v) => v.toFixed(1);
const wrap = (v, m) => ((v % m) + m) % m;
/* The share of the way to a target covered in dt seconds. */
const ease = (dt, rate) => 1 - Math.exp(-dt * rate);
const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const CSS = `.gbm-scene{margin:0 0 1.5rem;outline-offset:4px}
.gbm-scene:focus-visible{outline:2px solid currentColor}
.gbm-stage{display:block;width:100%;height:auto;border-radius:10px;overflow:hidden}
.gbm-type{display:block;margin:.6rem auto 0;min-height:44px;min-width:8rem;padding:.4rem 1.5rem;font:inherit;font-weight:600;color:inherit;background:transparent;border:2px solid currentColor;border-radius:8px;cursor:pointer;touch-action:manipulation}`;

function el(parent, name, attrs = {}) {
  const e = document.createElementNS(NS, name);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
}
const put = (e, k, v) => { if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
const paintIn = (parent, markup) => { const g = el(parent, "g"); g.innerHTML = markup; return g; };

/* A figure that holds its own <g>. draw(key, options) rebuilds its markup only
   for a new key, at most thirty times a second, and keeps what it has built. */
let figures = 0;
function figure(parent, base) {
  const g = el(parent, "g", { id: `gbm-f${figures++}` }), made = new Map();
  let shown = "", at = -1;
  const self = {
    g, fig: null,
    draw(key, extra, now) {
      if (key === shown || (self.fig && now - at < 1 / 30)) return false;
      let m = made.get(key);
      if (!m) {
        const r = whole({ ...base, ...extra });
        m = { fig: r.fig, style: r.styleAttr.replace(/^\s*style="|"$/g, ""), inner: r.inner };
        if (made.size > 240) made.clear();
        made.set(key, m);
      }
      g.innerHTML = m.inner;
      if (m.style) put(g, "style", m.style);
      self.fig = m.fig; self.style = m.style; shown = key; at = now;
      return true;
    },
  };
  return self;
}

/* The middle of a path's own points. */
function middle(d) {
  const n = (d.match(/-?\d*\.?\d+/g) || []).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

/* ---- The rope. ---- */
function tug(svg) {
  const k = 0.42, ground = 372;
  paintIn(svg, `<defs><linearGradient id="gbm-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9c6de"/><stop offset=".6" stop-color="#f0d3c6"/><stop offset="1" stop-color="#f8e6c4"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#gbm-dusk)"/>
<circle cx="760" cy="92" r="34" fill="#fbf0d2"/>
<path d="M0,270Q120,190 270,250T560,236Q700,190 820,240T960,228V420H0Z" fill="#c3b3bd"/>
<path d="M0,306Q170,262 340,300T700,292Q850,268 960,296V420H0Z" fill="#b9a584"/>
<path d="M0,326H960V420H0Z" fill="#c99b62"/>
<path d="M448,326H512C505,352 540,382 548,420H412C422,384 455,356 448,326Z" fill="#7fa6b4"/>
<path d="M448,326C455,356 422,384 412,420M512,326C505,352 540,382 548,420" fill="none" stroke="#8a6a43" stroke-width="7"/>`);
  const water = el(svg, "path", { d: "M466,344h22M486,366h26M452,388h24M492,406h30", stroke: "#dcebee", "stroke-width": 3, "stroke-linecap": "round", fill: "none" });
  const shade = el(svg, "g", { fill: "#8a6438", opacity: ".4" });
  /* Front of each team first: who, where the feet are, and the fur's tone.
     Each one farther back in the line stands a step farther off, so it is a
     little higher on the screen, a little smaller, and lighter. */
  const left = [["oak", "gorilla", 350], ["boulder", "orangutan", 222], ["sapling", "chimpanzee", 98]];
  const right = [["cedar", "gorilla", 610], ["reed", "chimpanzee", 738], ["ridge", "gorilla", 860]];
  const TONES = ["", "--f:#2a303b;--ink-c:#2a303b;--f-far:#3d4350;--f-nl:#363d49;--f-shade:#20252e", "--f:#434b5a;--ink-c:#434b5a;--f-far:#555d6c;--f-nl:#505868;--f-shade:#373e4b"];
  const sides = [left, right].map((team, side) => team.map(([build, who, x], i) => {
    const size = k * (1 - 0.06 * i), y = ground - 13 * i;
    return { build, who, x, y, i, side, k: size, dir: side ? -1 : 1, tone: TONES[i], shadow: el(shade, "ellipse", { cy: y + 2, rx: 46, ry: 7 }) };
  }));
  /* The loose ends lie behind the teams. */
  const ends = el(svg, "g", { fill: "none", "stroke-linecap": "round" });
  const endEdge = el(ends, "path", { stroke: "#4a2f17", "stroke-width": 8 }), endCore = el(ends, "path", { stroke: "#e3bd7e", "stroke-width": 4.4 });
  const layer = el(svg, "g");
  /* Each puller's near arm is laid once more over the whole line of bodies,
     so it is seen to reach the rope past the one in front. */
  const arms = el(svg, "g");
  const backFirst = sides.flatMap((team) => [...team].reverse());
  for (const p of backFirst) {
    const holder = el(layer, "g", { style: p.tone });
    const rim = el(holder, "use", { stroke: "#f4ead6", "stroke-width": 11, "stroke-linejoin": "round" });
    p.f = figure(holder, { view: "side", pose: "pull", build: p.build, who: p.who, size: 200 });
    rim.setAttribute("href", `#${p.f.g.id}`);
    p.arm = el(el(arms, "g", { style: p.tone }), "g");
    p.phase = p.i * 0.31 + p.side * 0.17;
  }
  const rope = el(svg, "g", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
  const ropeEdge = el(rope, "path", { stroke: "#4a2f17", "stroke-width": 8 }), ropeCore = el(rope, "path", { stroke: "#e3bd7e", "stroke-width": 4.4 });
  const twist = el(rope, "path", { stroke: "#9a7040", "stroke-width": 4.4, "stroke-dasharray": "2 9", "stroke-linecap": "butt" });
  const ribbon = el(svg, "g");
  ribbon.innerHTML = `<path d="M-6,0C-12,16 -4,26 -13,42L-4,37L-1,46C4,30 -1,18 6,2ZM2,2C8,14 4,24 14,34L6,34L8,42C-2,30 0,16 -4,4Z" fill="#c4332b"/><rect x="-8" y="-7" width="16" height="14" rx="5" fill="#c4332b" stroke="#7d1b16" stroke-width="2"/>`;
  /* The fists close over the rope. */
  const fists = el(svg, "g");
  for (const p of backFirst) p.grip = el(el(fists, "g", { style: p.tone }), "g");

  /* The rig's own two fists and near arm, taken from its shapes: the rope is
     run through the middle of each fist, wherever the pose has put it. */
  function hold(p) {
    const { ops, box } = p.f.fig, opts = { vars: true, size: 200, unit: box[3] / 200, id: `${p.f.g.id}-h` };
    const at = ops.flatMap((o, i) => (o.part === "hand" ? [i] : []));
    p.centers = at.map((i) => middle(ops[i].d));
    if (!p.centers.length) p.centers = p.f.fig.points.hands;
    p.grip.innerHTML = paint(at.flatMap((i) => [{ ...ops[i], stroke: "paper", w: 3 }, ...(ops[i + 1] && ops[i + 1].stroke && !ops[i + 1].part ? [ops[i + 1]] : [])]), opts);
    const from = ops.findIndex((o) => o.part === "arm-near");
    p.arm.innerHTML = from < 0 ? "" : paint(ops.slice(from).filter((o) => !o.slot), opts);
    for (const e of [p.grip, p.arm]) if (p.f.style) put(e, "style", p.f.style);
  }
  let pos = 0, leanL = 8, leanR = 10;
  return function step(s) {
    const slow = 0.25 + 0.17 * Math.sin(s.time * 0.55 + 2) + 0.05 * Math.sin(s.time * 1.3);
    leanL += (40 * s.energy - leanL) * ease(s.dt, 7);
    leanR += (40 * clamp(slow + 0.08) - leanR) * ease(s.dt, 4);
    pos += (clamp((s.energy - slow) * 1.6, -1, 1) - pos) * ease(s.dt, 1.3);
    const shift = -pos * 22;
    for (const p of backFirst) {
      const lean = Math.round(clamp(p.side ? leanR : leanL, 0, 40)), t = Math.floor(wrap(s.time / 2.6 + p.phase, 1) * 24);
      if (p.f.draw(`${lean}/${t}`, { lean, t: t / 24 }, s.now)) hold(p);
      const x = p.x + shift, where = `translate(${n1(x)} ${p.y}) scale(${(p.dir * p.k).toFixed(3)} ${p.k.toFixed(3)})`;
      for (const e of [p.f.g, p.arm, p.grip]) put(e, "transform", where);
      put(p.shadow, "cx", n1(x));
      p.hands = p.centers.map((h) => [x + p.dir * p.k * h[0], p.y + p.k * h[1]]);
    }
    /* The rope runs from one loose end, through every fist in the order they
       stand, to the other, and sags a little across the longer gaps. */
    const [L, R] = sides;
    const lh = L.flatMap((p) => p.hands).sort((a, b) => a[0] - b[0]), rh = R.flatMap((p) => p.hands).sort((a, b) => a[0] - b[0]);
    const line = [...lh, ...rh], a = line[0], z = line[line.length - 1];
    const d = line.map((q, i) => {
      if (!i) return `M${n1(q[0])},${n1(q[1])}`;
      const o = line[i - 1], sag = i === lh.length ? 0 : clamp((q[0] - o[0] - 30) / 12, 0, 7);
      return `Q${n1((o[0] + q[0]) / 2)},${n1((o[1] + q[1]) / 2 + sag)} ${n1(q[0])},${n1(q[1])}`;
    }).join("");
    put(ropeEdge, "d", d); put(ropeCore, "d", d); put(twist, "d", d);
    const tail = (q, dir) => `M${n1(q[0])},${n1(q[1])}C${n1(q[0] + dir * 30)},${n1(q[1] + 4)} ${n1(q[0] + dir * 24)},${ground - 24} ${n1(clamp(q[0] + dir * 70, 4, W - 4))},${ground - 22}`;
    const loose = tail(a, -1) + tail(z, 1);
    put(endEdge, "d", loose); put(endCore, "d", loose);
    const u = lh[lh.length - 1], v = rh[0], rx = clamp(480 - pos * 62, u[0] + 14, v[0] - 14);
    put(ribbon, "transform", `translate(${n1(rx)} ${n1(mixNum(u[1], v[1], (rx - u[0]) / (v[0] - u[0] || 1)))}) rotate(${n1(Math.sin(s.time * 1.7) * 5)})`);
    put(water, "transform", `translate(0 ${n1(Math.sin(s.time * 1.1) * 3)})`);
  };
}

/* ---- The fire. ---- */
function fire(svg) {
  const fx = 480, fy = 318, squash = 0.82;
  const trees = [[46, 150, 1.2], [118, 120, 0.9], [190, 140, 0.7], [800, 128, 0.85], [872, 160, 1.25], [934, 122, 0.95], [700, 108, 0.6], [290, 112, 0.6], [384, 100, 0.5]];
  paintIn(svg, `<defs><linearGradient id="gbm-late" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6c4dc"/><stop offset="1" stop-color="#f4d9c4"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#gbm-late)"/>
<path d="M0,124Q240,86 480,108T960,108V420H0Z" fill="#8f9a72"/>
${trees.map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="34" ry="9" fill="#6f7a57"/><path d="M0,-92L26,-48H14L34,-18H20L42,6H-42L-20,-18H-34L-14,-48H-26Z" fill="#5d6e55"/></g>`).join("")}
<ellipse cx="480" cy="292" rx="446" ry="126" fill="#c9a06a"/>
<ellipse cx="480" cy="296" rx="380" ry="106" fill="#d9b47e"/>`);
  const glow = el(svg, "ellipse", { cx: fx, cy: fy, rx: 130, ry: 48, fill: "#f4cf82", opacity: ".6" });
  const stones = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU + 0.2; return { x: fx + 66 * Math.cos(a), y: fy + 25 * Math.sin(a), r: 11 + ((i * 7) % 3) * 1.6 }; });
  const stone = (s) => `<ellipse cx="${n1(s.x)}" cy="${n1(s.y)}" rx="${n1(s.r)}" ry="${n1(s.r * 0.68)}" fill="#8b8580" stroke="#4d4844" stroke-width="2"/><ellipse cx="${n1(s.x - 2)}" cy="${n1(s.y - 2.5)}" rx="${n1(s.r * 0.55)}" ry="${n1(s.r * 0.28)}" fill="#aaa39c"/>`;
  const shade = el(svg, "g", { fill: "#96713f", opacity: ".45" });
  /* wide and narrow: where the feet stand, the size, and which way it faces. */
  const keeper = (layer, build, who, wide, narrow, phase) => ({ shadow: el(shade, "ellipse"), f: figure(layer, { build, who, size: Math.round(420 * wide[2]) }), wide, narrow, phase });
  /* The farthest first, so each nearer one stands in front. */
  const back = el(svg, "g");
  const far = keeper(back, "sapling", "female", [586, 232, 0.4, -1], [504, 208, 0.48, -1], 1.9);
  const mid = keeper(back, "boulder", "orangutan-pads", [732, 322, 0.47, -1], [634, 348, 0.48, -1], 4.1);
  paintIn(svg, stones.filter((s) => s.y < fy).sort((a, b) => a.y - b.y).map(stone).join("") + `<path d="M${fx - 38},${fy + 8}L${fx + 34},${fy - 10}M${fx - 32},${fy - 9}L${fx + 40},${fy + 9}" stroke="#4a2c18" stroke-width="12" stroke-linecap="round"/>`);
  const flames = [["#d2541f", 1, 0], ["#ee8d2b", 0.72, 2.1], ["#f9cf55", 0.45, 4.4]].map(([fill, size, phase]) => ({ e: el(svg, "path", { fill }), size, phase }));
  paintIn(svg, stones.filter((s) => s.y >= fy).sort((a, b) => a.y - b.y).map(stone).join(""));
  const front = el(svg, "g");
  const near = keeper(front, "oak", "gorilla", [244, 402, 0.56, 1], [316, 410, 0.58, 1], 0);
  const keepers = [far, mid, near];
  const logs = el(svg, "g");
  let flying = [], last = -9, grown = 0.25, seen = 0, toss = 0;
  return function step(s) {
    for (const p of keepers) {
      const [x, y, k, dir] = s.narrow ? p.narrow : p.wide;
      Object.assign(p, { x, y, k, dir });
      put(p.shadow, "cx", String(x)); put(p.shadow, "cy", String(y - 3)); put(p.shadow, "rx", n1(150 * k)); put(p.shadow, "ry", n1(30 * k));
      const typing = p === near && (s.boost > 0.12 || flying.length > 0);
      const stance = typing ? "typing" : "ready";
      p.f.draw(stance, { stance }, s.now);
      const breathe = 1 + 0.012 * Math.sin(s.time * 1.7 + p.phase);
      /* A short lean into the throw, from the feet. */
      const lean = p === near ? 6 * Math.sin(Math.PI * (1 - toss)) * (toss > 0 ? 1 : 0) : 0;
      put(p.f.g, "transform", `translate(${p.x} ${p.y}) rotate(${n1(lean)}) scale(${p.dir * p.k} ${(p.k * squash * breathe).toFixed(4)})`);
    }
    if (s.presses !== seen) {
      seen = s.presses;
      if (s.now - last > 0.42 && flying.length < 4) {
        last = s.now; toss = 1;
        const hands = near.f.fig.points.hands, h = hands[hands.length - 1];
        const e = el(logs, "g");
        e.innerHTML = `<rect x="-19" y="-6.5" width="38" height="13" rx="6" fill="#7a4a26" stroke="#3b2110" stroke-width="2.5"/><ellipse cx="17" cy="0" rx="4" ry="5.5" fill="#d9a86a"/>`;
        flying.push({ e, u: 0, x: near.x + near.dir * near.k * h[0], y: near.y + near.k * squash * h[1] });
      }
    }
    toss = Math.max(0, toss - s.dt / 0.4);
    flying = flying.filter((l) => {
      l.u += s.dt / 0.75;
      if (l.u >= 1) { l.e.remove(); return false; }
      put(l.e, "transform", `translate(${n1(mixNum(l.x, fx, l.u))} ${n1(mixNum(l.y, fy - 8, l.u) - 96 * Math.sin(Math.PI * l.u))}) rotate(${n1(l.u * 340 - 20)})`);
      return true;
    });
    /* The fire grows and settles slowly, and its colors never change. */
    grown += (s.energy - grown) * ease(s.dt, 2);
    for (const fl of flames) {
      const t = s.time, w = 40 * (0.55 + 0.45 * fl.size) * (1 + 0.2 * grown), h = (54 + 62 * grown) * fl.size + 8;
      const a = Math.sin(t * 2.1 + fl.phase), b = Math.sin(t * 1.6 + fl.phase * 2), c = Math.sin(t * 2.7 + fl.phase * 0.7), y = fy + 6 - (1 - fl.size) * 5;
      put(fl.e, "d", `M${n1(fx - w)},${n1(y - 8)}C${n1(fx - w * 1.05)},${n1(y - h * 0.4)} ${n1(fx - w * 0.5 + a * 4)},${n1(y - h * 0.38)} ${n1(fx - w * 0.55 + a * 7)},${n1(y - h * (0.72 + 0.09 * b))}C${n1(fx - w * 0.25)},${n1(y - h * 0.52)} ${n1(fx - w * 0.2)},${n1(y - h * 0.5)} ${n1(fx + b * 6)},${n1(y - h * (1 + 0.08 * a))}C${n1(fx + w * 0.02)},${n1(y - h * 0.66)} ${n1(fx + w * 0.3)},${n1(y - h * 0.6)} ${n1(fx + w * 0.55 + c * 6)},${n1(y - h * (0.68 + 0.1 * c))}C${n1(fx + w * 0.5)},${n1(y - h * 0.4)} ${n1(fx + w * 1.08)},${n1(y - h * 0.34)} ${n1(fx + w)},${n1(y - 8)}C${n1(fx + w * 0.7)},${n1(y + 9)} ${n1(fx - w * 0.7)},${n1(y + 9)} ${n1(fx - w)},${n1(y - 8)}Z`);
    }
    put(glow, "rx", n1(120 + 60 * grown)); put(glow, "ry", n1(44 + 22 * grown));
  };
}

/* ---- The road. ---- */
/* The open car, round the driver's hips at 0, 0. The road is at y 78. */
const FAR_SIDE = (c) => `<path d="M-108,-36Q-108,-46 -96,-46H-58Q-46,-46 -44,-34L-38,-14H134L146,-38H162V46H-108Z" fill="${c}"/><path d="M-108,-36Q-108,-46 -96,-46H-58Q-46,-46 -44,-34L-38,-14H134L146,-38H162V46H-108Z" fill="#0c0f13" opacity=".34"/>`;
const NEAR_SIDE = (c) => `<path d="M-116,-20Q-116,-30 -104,-30H-64Q-46,-30 -36,-12Q-28,2 -10,2H98Q118,2 128,-18Q128,-30 144,-30H166Q204,-22 206,14V40Q206,52 194,52H-104Q-116,52 -116,40Z" fill="${c}" stroke="#3a1d12" stroke-width="3"/>
<path d="M-106,30H196" stroke="#f4ead6" stroke-width="5" stroke-linecap="round"/><path d="M-30,6H96" stroke="#0c0f13" stroke-width="3" opacity=".3" stroke-linecap="round"/><ellipse cx="197" cy="8" rx="6" ry="9" fill="#f9e3a0" stroke="#3a1d12" stroke-width="2"/>`;
const SCREEN = `<path d="M148,-30L134,-84H142L160,-30Z" fill="#dbe9ee" opacity=".75" stroke="#3a1d12" stroke-width="3" stroke-linejoin="round"/>`;
const WHEELS = [-64, 150];
const wheelMark = `<circle r="27" fill="#24272c"/><circle r="15" fill="#d8d3c8"/>`;
const spokeMark = `<path d="M-13,0H13M0,-13V13" stroke="#55504a" stroke-width="4" stroke-linecap="round"/><circle r="4.5" fill="#24272c"/>`;

function drive(svg) {
  const period = 960;
  paintIn(svg, `<defs><linearGradient id="gbm-eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4c8e0"/><stop offset="1" stop-color="#f8e3c4"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#gbm-eve)"/>`);
  const hills = (d, fill) => paintIn(svg, [0, 1].map((i) => `<path transform="translate(${i * period} 0)" d="${d}" fill="${fill}"/>`).join(""));
  const farHills = hills("M0,190Q110,96 250,168Q330,112 450,150Q580,70 710,168Q830,118 961,190V230H0Z", "#c5b4c2");
  const nearHills = hills("M0,206Q130,150 270,200Q420,156 560,204Q760,140 961,206V236H0Z", "#b3a47e");
  paintIn(svg, `<rect y="212" width="${W}" height="208" fill="#c99b62"/><rect y="228" width="${W}" height="186" fill="#b7aca0"/><path d="M0,230H960M0,411H960" stroke="#efe6d2" stroke-width="3"/>`);
  const dashes = [272, 344].map((y) => el(svg, "path", { d: `M-10,${y}H970`, stroke: "#f4ecda", "stroke-width": 5, "stroke-dasharray": "36 44", fill: "none" }));
  const post = `<rect x="-4" y="-34" width="8" height="36" rx="2" fill="#efe6d2" stroke="#6f5b3f" stroke-width="2"/><rect x="-4" y="-28" width="8" height="8" fill="#c4332b"/>`;
  const posts = Array.from({ length: 5 }, () => paintIn(svg, post));
  /* Far lane first. seat: where the driver's hips are. */
  /* wide and narrow: where the seat is and the car's size. */
  const cars = [
    { build: "sapling", who: "orangutan", wide: [668, 189, 0.74], narrow: [508, 176, 0.84], color: "#4f8f86", phase: 2.2 },
    { build: "cedar", who: "chimpanzee", wide: [150, 258, 0.86], narrow: [312, 254, 0.94], color: "#d8a23c", phase: 4.3 },
    { build: "ridge", who: "gorilla", wide: [408, 322, 0.99], narrow: [450, 340, 1.04], color: "#c25a3c", phase: 0.4 },
  ];
  const k = 0.45;
  for (const c of cars) {
    c.g = el(svg, "g");
    el(c.g, "ellipse", { cx: 45, cy: 79, rx: 170, ry: 9, fill: "#4d453d", opacity: ".35" });
    paintIn(c.g, FAR_SIDE(c.color));
    const wheel = el(c.g, "g");
    const inCar = el(c.g, "g");
    c.f = figure(inCar, { view: "side", pose: "drive", build: c.build, who: c.who, size: 200 });
    c.f.draw("0", { t: 0 }, 0);
    /* The hips of the drive pose, in the figure's own units: the side body's
       own point, or the pose's arithmetic where it gives none. */
    const B = ofKind(BUILDS[c.build], KINDS[c.who]), leg = (B.g && B.g.hip) || B.hipY * 0.74;
    c.hip = c.f.fig.points.hip || [-0.26 * leg, -Math.max(B.thigh * 1.25, leg * 0.54)];
    put(c.f.g, "transform", `translate(${n1(-k * c.hip[0])} ${n1(-k * c.hip[1])}) scale(${k})`);
    /* A steering wheel where this driver's hands are. */
    const hs = c.f.fig.points.hands, hx = k * ((hs[0][0] + hs[1][0]) / 2 - c.hip[0]) + 6, hy = k * ((hs[0][1] + hs[1][1]) / 2 - c.hip[1]);
    wheel.innerHTML = `<path d="M${n1(hx)},${n1(hy + 2)}L144,8" stroke="#33363b" stroke-width="7" stroke-linecap="round"/><ellipse cx="${n1(hx)}" cy="${n1(hy)}" rx="8" ry="22" transform="rotate(-24 ${n1(hx)} ${n1(hy)})" fill="none" stroke="#33363b" stroke-width="6"/>`;
    paintIn(c.g, NEAR_SIDE(c.color) + SCREEN);
    c.spokes = WHEELS.map((x) => { const g = el(c.g, "g", { transform: `translate(${x} 51)` }); g.innerHTML = wheelMark; return paintIn(g, spokeMark); });
  }
  let gone = 0, speed = 0.25;
  return function step(s) {
    speed += (s.energy - speed) * ease(s.dt, 2.5);
    gone += s.dt * (50 + 420 * speed);
    put(farHills, "transform", `translate(${n1(-wrap(gone * 0.08, period))} 0)`);
    put(nearHills, "transform", `translate(${n1(-wrap(gone * 0.2, period))} 0)`);
    for (const d of dashes) put(d, "stroke-dashoffset", n1(wrap(gone, 80)));
    posts.forEach((p, i) => put(p, "transform", `translate(${n1(wrap(i * 210 - gone, 1050) - 40)} 232)`));
    const turn = wrap((gone / 27) * (180 / Math.PI), 360);
    for (const c of cars) {
      const t = Math.floor(wrap(s.time * (0.5 + 1.4 * speed) + c.phase, 1) * 24);
      c.f.draw(String(t), { t: t / 24 }, s.now);
      const [cx, seat, size] = s.narrow ? c.narrow : c.wide;
      const x = cx + 22 * Math.sin(s.time * 0.45 + c.phase) + 8 * Math.sin(s.time * 1.1 + c.phase * 2);
      put(c.g, "transform", `translate(${n1(x)} ${seat}) scale(${size})`);
      for (const sp of c.spokes) put(sp, "transform", `rotate(${n1(turn)})`);
    }
  };
}

/* ---- Mounting, input, and the one loop. ---- */
const BUILDERS = { tug, fire, drive };
const scenes = [];
let raf = 0, before = 0, clock = 0, held = false, spent = 0, frames = 0, since = 0, told = false;
/* Below this width of scene, in CSS pixels, the middle of the action is shown
   taller: a 4 by 3 window on the same stage. */
const NARROW = 560;
const WINDOWS = { tug: "200 0 560 420", fire: "220 30 520 390", drive: "180 30 520 390" };

function mount(host, name) {
  const wrapEl = document.createElement("div");
  wrapEl.className = "gbm-scene"; wrapEl.tabIndex = 0;
  const svg = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ viewBox: `0 0 ${W} ${H}`, class: "gbm-stage", "aria-hidden": "true", focusable: "false", style: "width:100%;height:auto;--f:#0c0f13;--p:#f4ead6;--ink-c:#0c0f13;--paper-c:#f4ead6;--f-far:#23262b;--f-nl:#171a1f;--f-shade:#06080a;--f-lit:#1c2026;--f-ns:#06080a" })) svg.setAttribute(k, v);
  const button = document.createElement("button");
  button.type = "button"; button.className = "gbm-type"; button.textContent = "Type";
  wrapEl.append(svg, button);
  host.appendChild(wrapEl);
  const scene = { el: wrapEl, narrow: false, step: BUILDERS[name](svg), boost: 0, presses: 0, time: 0, seen: typeof IntersectionObserver !== "function", burst: 0 };
  const press = () => {
    scene.boost = clamp(scene.boost + 0.28);
    scene.presses++;
    if (still && scene.burst <= 0) scene.burst = 0.9;
    run();
  };
  button.addEventListener("click", press);
  wrapEl.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || ["Tab", "Escape", "Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
    /* The button answers Enter and Space with a click of its own. */
    if (e.target === button && (e.key === "Enter" || e.key === " ")) return;
    if (e.key === " ") e.preventDefault();
    press();
  });
  scenes.push(scene);
  const fit = () => {
    const width = wrapEl.clientWidth, narrow = width > 0 && width < NARROW;
    const box = narrow ? WINDOWS[name] : `0 0 ${W} ${H}`;
    if (svg.getAttribute("viewBox") === box) return false;
    svg.setAttribute("viewBox", box); scene.narrow = narrow;
    return true;
  };
  fit();
  frame(scene, 0, 0);
  if (typeof ResizeObserver === "function") new ResizeObserver(() => { if (fit()) frame(scene, 0, clock); }).observe(wrapEl);
  return scene;
}

function frame(scene, dt, now) {
  scene.time += dt;
  scene.boost = Math.max(0, scene.boost - dt * 0.5);
  const idle = 0.25 + 0.07 * Math.sin(scene.time * 0.7);
  scene.step({ dt, now, narrow: scene.narrow, time: scene.time, boost: scene.boost, presses: scene.presses, energy: clamp(idle + scene.boost * 0.75) });
}

const busy = () => !document.hidden && scenes.some((s) => s.seen && (!still || s.burst > 0));
function run() {
  if (!raf && !held && busy()) { before = 0; raf = requestAnimationFrame(tick); }
}
function tick(ms) {
  raf = 0;
  const now = ms / 1000, dt = before ? Math.min(0.05, now - before) : 1 / 60, start = performance.now();
  before = now; clock = now;
  for (const s of scenes) {
    if (!s.seen || (still && s.burst <= 0)) continue;
    frame(s, dt, now);
    if (still) { s.burst -= dt; if (s.burst <= 0) s.boost = 0; }
  }
  spent += performance.now() - start; frames++;
  if (!since) since = now;
  if (!told && now - since >= 5) { told = true; console.log(`gbm: ${(spent / frames).toFixed(2)} ms per frame over ${frames} frames`); }
  if (busy()) raf = requestAnimationFrame(tick);
}

/* For a test: stop the loop and move every scene on by ms of its own time. */
function stepBy(ms) {
  held = true;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  for (let left = ms / 1000; left > 1e-6; left -= 1 / 60) {
    const dt = Math.min(1 / 60, left);
    clock += dt;
    for (const s of scenes) frame(s, dt, clock);
  }
}

if (typeof document !== "undefined") {
  window.__gbmStep = stepBy;
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);
  const watch = typeof IntersectionObserver === "function" && new IntersectionObserver((list) => {
    for (const entry of list) for (const s of scenes) if (s.el === entry.target) s.seen = entry.isIntersecting;
    run();
  });
  for (const name of Object.keys(BUILDERS)) {
    const host = document.querySelector(`[data-scene="${name}"]`);
    if (!host) continue;
    try { const scene = mount(host, name); if (watch) watch.observe(scene.el); }
    catch (error) { console.error(`gbm: the ${name} scene did not mount`, error); }
  }
  document.addEventListener("visibilitychange", run);
  run();
}
