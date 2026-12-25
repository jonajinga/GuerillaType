/* The scenery of the camp at the foot of the page, painted plane by plane
   (foot/scene.js; plans/footer.md). The owner, December 23, 2026: "The
   quality standard for the art in this footer should be the same art
   quality found in the fireworks game session".

   So it is painted as that game's places are: every thing has a paint of
   its own, which the hour lights and the air between fades; a lamp throws a
   pool of light on what is near it; the water shows what stands over it;
   and leaves, grass, and snow are many small marks. Each plane is a canvas
   painted once for a size and an hour, and moved after that by the browser
   alone (foot.css). y is 0 at the horizon and up is less than 0. */
const TAU = Math.PI * 2;
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;
const shade = (h, k) => "#" + [1, 3, 5].map((i) => Math.round(Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
const WARM = "255,178,92";

/* A plane: x 0 in its middle, `top` units above y 0 and `deep` below.
   res is device pixels to a unit. */
function plane(W, top, deep, res, L, seed, draw, ox = 0, oy = 0) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  cv.width = Math.max(1, Math.round(W * res)); cv.height = Math.max(1, Math.round((top + deep) * res));
  cv.style.cssText = `position:absolute;left:50%;margin-left:${ox - W / 2}px;bottom:${-deep - oy}px;transform-origin:${W / 2}px ${top}px;width:${W}px;height:${top + deep}px`;
  c.scale(res, res); c.translate(W / 2, top); c.lineCap = c.lineJoin = "round";
  const p = {
    c, L, W, half: W / 2, rand: rng(seed), far: 0,
    f: (k, a = 1) => { c.fillStyle = L.paint(k, p.far); c.globalAlpha = a; }, s: (k, t, a = 1) => { c.strokeStyle = L.paint(k, p.far); c.lineWidth = t; c.globalAlpha = a; },
    poly: (pts, open) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (!open) c.closePath(); },
    fill: (k, pts, a) => { p.f(k, a); p.poly(pts); c.fill(); },
    dot: (x, y, r, ry = r, turn = 0) => { c.beginPath(); c.ellipse(x, y, r, ry, turn, 0, TAU); c.fill(); },
    /* A lamp's pool of light, on whatever is painted already. */
    glow: (x, y, r, a, k = WARM) => { const on = a * L.lamps * (1 - p.far * .4); if (on < .02) return; c.save(); c.globalAlpha = 1; c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${on})`); g.addColorStop(.35, `rgba(${k},${on * .42})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
    /* The same light, but only on what stands there, and none on the air. */
    warm: (x, y, r, a, k = WARM, ry = r) => { const on = a * L.lamps; if (on < .02) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(res, res); c.translate(W / 2 + x, top + y); c.scale(1, ry / r); c.globalAlpha = 1; c.globalCompositeOperation = "source-atop"; const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${k},${on})`); g.addColorStop(.5, `rgba(${k},${on * .4})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); },
    /* The air that gathers at the foot of a plane. */
    mist: (y0, y1, a, k = L.vars["sky-3"]) => { c.save(); c.globalAlpha = a; c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, k + "00"); g.addColorStop(1, k); c.fillStyle = g; c.fillRect(-p.half, y0, W, deep - y0); c.restore(); },
  };
  draw(p); c.globalAlpha = 1;
  return { cv, W, top, deep, res };
}

/* ---- far off ---- */
/* A mountain: a ragged edge, a spine that parts its lit face from its dark
   one, spurs on both, and snow that lies deeper in the lee. */
function mountain(p, x, h, w, snow, rock, lit) {
  const { c, rand: r } = p, side = (d) => { const pts = []; for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([x + d * w * (t ** 1.12 + (r() - .5) * .05), -h * (1 - t) + (r() - .4) * h * .05]); } return pts; };
  const L = side(-1), R = side(1), spine = [[x, -h]]; let sx = x;
  for (let i = 1; i < 10; i++) { sx += (i % 2 ? 1 : -.62) * w * (.05 + r() * .07); spine.push([sx, -h * (1 - i / 9)]); }
  c.save(); p.poly([[x - w * 1.04, 60], ...L.slice().reverse(), [x, -h], ...R, [x + w * 1.04, 60]]); p.f(rock); c.fill(); c.clip();
  p.fill(lit, [...spine, [sx, 60], [x - w * 1.2, 60], [x - w * 1.2, -h * .1], [x - w * .2, -h * 1.1], [x, -h * 1.1]]);
  for (let i = 1; i < 9; i++) {
    const [a, b] = spine[i], q = h * (.12 + r() * .16);
    p.fill(shade(lit, .84), [[a, b], [a - q * .62, b + q * 1.05], [a - q * .1, b + q * .78], [a + q * .14, b + q * 1.3]], .8);
    if (i % 2) p.fill(shade(rock, 1.22), [[a, b], [a + q * .9, b + q * 1.15], [a + q * .34, b + q * .82]], .7);
    p.fill(shade(rock, .84), [[a + w * .2, b + q * .2], [a + w * .2 + q * .7, b + q * 1.4], [a + w * .2 - q * .1, b + q]], .6);
  }
  /* Snow, by a ragged line, with rock showing through and tongues of it below. */
  const line = -h * (1 - snow), n = 15, edge = (k) => Array.from({ length: n + 1 }, (_, i) => [x + w * snow * 1.5 * (1 - (2 * i) / n), line + (i % 2 ? -1 : 1) * h * (.03 + r() * .075) + k]);
  c.save(); p.poly([...spine, [sx, 60], [x - w * 1.2, 60], [x - w, -h * 1.1], [x, -h * 1.1]]); c.clip(); p.fill("#f7fafc", [[x - w, -h * 1.1], [x + w, -h * 1.1], ...edge(0)]); c.restore();
  c.save(); p.poly([...spine, [sx, 60], [x + w * 1.2, 60], [x + w, -h * 1.1], [x, -h * 1.1]]); c.clip(); p.fill("#b9cbe0", [[x + w, -h * 1.1], [x - w, -h * 1.1], ...edge(-h * .03).reverse()]); p.fill("#d6e2ee", [[x, -h], [x + w * snow * .42, line * .985], [x + w * snow * .2, -h * (1 - snow * .62)]], .9); c.restore();
  /* The folds of the snow itself, which are all there is to see in winter. */
  c.save(); p.poly([[x - w * 2, -h * 1.1], [x + w * 2, -h * 1.1], [x + w * 2, line], [x - w * 2, line]]); c.clip();
  for (let i = 1; i < 9; i++) { const [a, b] = spine[i], q = h * (.13 + r() * .13); p.fill("#cddbe9", [[a, b], [a - q * .72, b + q * 1.25], [a - q * .3, b + q * .8], [a + q * .02, b + q * 1.35]], .85); p.fill("#9fb5cf", [[a + q * .5, b + q * .1], [a + q * 1.3, b + q * 1.5], [a + q * .62, b + q * 1.05]], .8); }
  c.restore();
  for (let i = 0; i < 6; i++) { const a = x + (r() - .62) * w * snow, b = line - h * snow * r() * .5, q = h * .05; p.fill(shade(lit, .92), [[a, b], [a - q * .7, b + q * 1.4], [a + q * .3, b + q * .9]], .75); }
  for (let i = 0; i < 7; i++) { const a = x - w * (.55 * r() - .06), b = line + h * (.03 + r() * .1), q = h * (.05 + r() * .1); p.fill("#f7fafc", [[a, b], [a - q * .5, b + q], [a - q * .3, b + q * .3]], .75); }
  c.restore();
}
/* Clouds: a flat foot and a few heads, lit from over them. */
function cloud(p, x, y, q) {
  const { c, rand: r } = p, n = 5 + Math.floor(r() * 3), heads = Array.from({ length: n }, (_, i) => { const t = (i + .5) / n; return [x + (t - .5) * q * 2.3, q * (.2 + .34 * Math.sin(t * Math.PI) * (.7 + r() * .6))]; });
  const shape = (dx, dy, k) => { c.beginPath(); for (const [a, b] of heads) { c.moveTo(a + dx + b * k, y - b * .4 + dy); c.arc(a + dx, y - b * .4 + dy, b * k, 0, TAU); } c.roundRect(x - q * 1.32 + dx, y - q * .14 + dy, q * 2.64, q * .27, q * .13); };
  c.save(); shape(0, 0, 1); c.fillStyle = p.L.vars["cloud-d"]; c.globalAlpha = .92; c.fill(); c.clip();
  shape(-q * .05, -q * .1, .96); c.fillStyle = p.L.vars.cloud; c.globalAlpha = .75; c.fill();
  c.beginPath(); for (const [a, b] of heads) { const u = a - b * .2, v = y - b * .74; c.moveTo(u + b * .62, v); c.ellipse(u, v, b * .62, b * .5, 0, 0, TAU); } c.globalAlpha = p.L.night ? .07 : .5; c.fillStyle = "#ffffff"; c.fill();
  c.restore();
}

/* ---- trees ---- */
const SNOWY = "#eef4f9";
/* A pine for far off: a silhouette, and its lit side. */
function speck(p, x, y, h, k) { p.fill(k, [[x, y - h], [x + h * .1, y - h * .62], [x + h * .07, y - h * .6], [x + h * .17, y - h * .28], [x + h * .12, y - h * .27], [x + h * .22, y], [x - h * .22, y], [x - h * .12, y - h * .27], [x - h * .17, y - h * .28], [x - h * .07, y - h * .6], [x - h * .1, y - h * .62]]); p.fill(p.L.snow ? "#dfe9f2" : shade(k, 1.3), [[x, y - h], [x - h * .1, y - h * .62], [x - h * .07, y - h * .6], [x - h * .17, y - h * .28], [x - h * .12, y - h * .27], [x - h * .22, y], [x - h * .1, y - h * .1], [x - h * .03, y - h * .5]], .8); }
/* A pine near enough to see its boughs: each tier hangs in fingers. */
function pine(p, x, y, h, k = "#2f5c48") {
  const { c, rand: r } = p, w = h * .25, n = h > 220 ? 9 : 7;
  p.f("#4a3428"); c.fillRect(x - h * .018, y - h * .14, h * .036, h * .14);
  for (let i = 0; i < n; i++) {
    const t = i / n, top = y - h + t * h * .86, ww = w * (.2 + .8 * ((i + 1) / n) ** .9), bot = top + h * (.2 + .02 * t), f = 4 + i, lean = (r() - .5) * ww * .12;
    const pts = []; for (let j = 0; j <= f * 2; j++) { const u = j / (f * 2) * 2 - 1, drop = 1 - u * u * .22; pts.push([x + u * ww + lean, top + (bot - top) * drop + (j % 2 ? -h * .018 : h * (.006 + r() * .012))]); }
    const curve = (list, k2) => { c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x - ww * .3, top + (bot - top) * .5, list[0][0], list[0][1]); for (const [a, b] of list.slice(1)) c.lineTo(a, b); c.quadraticCurveTo(x + (k2 ? -ww * .04 : ww * .3), top + (bot - top) * .5, x, top); c.fill(); };
    p.f(shade(k, .62)); c.save(); c.translate(0, h * .014); curve(pts); c.restore();
    p.f(k); curve(pts);
    p.f(shade(k, 1.36), .85); curve(pts.slice(0, f + 1), true);
    p.s(shade(k, 1.7), h * .0045, .55); c.beginPath(); for (let j = 0; j < 4; j++) { const u = -.12 - r() * .72, a = x + u * ww, b = top + (bot - top) * (.45 + .4 * Math.abs(u)); c.moveTo(a, b); c.lineTo(a - ww * .09, b + h * .02); } c.stroke();
    if (p.L.snow) { p.f("#c9d8e8"); c.save(); c.translate(0, -h * .012); curve(pts.map(([a, b], j) => [x + (a - x) * .97, b - h * (j % 2 ? .03 : .022)])); c.restore(); p.f("#f7fafc"); c.save(); c.translate(0, -h * .018); curve(pts.slice(0, f + 1).map(([a, b], j) => [x + (a - x) * .95, b - h * (j % 2 ? .032 : .026)]), true); c.restore(); }
  }
}
/* A broad tree. Its leaves are heads of dark and light with dabs on them;
   in winter it is bare, with snow along its limbs. `limbs` and `heads` are
   shares of its height. */
const LIMBS = [[.02, -.3, .24, -.64], [-.02, -.34, -.25, -.66], [0, -.46, .12, -.84], [0, -.5, -.11, -.88], [.1, -.44, .36, -.52], [-.1, -.46, -.36, -.54]];
const FIT = .6;
const HEADS = [[0, -.8, .21], [-.22, -.68, .18], [.22, -.66, .19], [-.07, -.6, .19], [.11, -.88, .14], [-.33, -.56, .13], [.35, -.55, .13], [-.14, -.9, .12], [.04, -.68, .2]];
/* fit: what is higher than its lanterns is drawn this much lower, so that the
   crown ends inside a phone's sky. */
function broad(p, x, y, h, dabs = 16, part = "", fit = 1) {
  const { c, rand: r, L } = p, bark = "#54392a", low = (v) => (v < -.56 ? -.56 + (v + .56) * fit : v), Y = (v) => y + low((v - y) / h) * h, bough = (k, t, dx = 0) => { p.s(k, t); c.beginPath(); for (const [a, b, d, e] of LIMBS) { c.moveTo(x + a * h + dx, y + b * h); c.quadraticCurveTo(x + (a + d) * h * .42 + dx, y + low((b + e) * .52) * h, x + d * h + dx, y + low(e) * h); } c.stroke(); };
  if (part !== "leaf") {
  p.f(bark); c.beginPath(); c.moveTo(x - h * .07, y + h * .012); c.quadraticCurveTo(x - h * .03, y - h * .06, x - h * .03, y - h * .3); c.lineTo(x - h * .014, y - h * .6); c.lineTo(x + h * .014, y - h * .6); c.lineTo(x + h * .034, y - h * .3); c.quadraticCurveTo(x + h * .034, y - h * .06, x + h * .085, y + h * .012); c.fill();
  bough(bark, h * .03); bough(shade(bark, 1.35), h * .007, -h * .008);
  p.s(shade(bark, .66), h * .005); c.beginPath(); for (let i = 0; i < 7; i++) { const a = x + (r() - .5) * h * .05, b = y - h * r() * .34; c.moveTo(a, b); c.quadraticCurveTo(a + h * .008, b - h * .04, a, b - h * .08); } c.stroke();
  if (!L.leaf) {
    /* Each limb parts, and parts again, and the last twigs are the finest. */
    const snow = [], grow = (x0, y0, dir, len, t) => { const x1 = x0 + Math.cos(dir) * len, y1 = y0 + Math.sin(dir) * len, bend = (r() - .5) * len * .3; p.s(bark, t); c.beginPath(); c.moveTo(x0, Y(y0)); c.quadraticCurveTo((x0 + x1) / 2 + bend, Y((y0 + y1) / 2 - Math.abs(bend) * .4), x1, Y(y1)); c.stroke(); if (t > h * .004 && Math.abs(Math.cos(dir)) > .3) snow.push([x0, y0, (x0 + x1) / 2 + bend, (y0 + y1) / 2 - Math.abs(bend) * .4, x1, y1, t]); if (len < h * .045) return; for (const d of [-1, 1]) grow(x1, y1, dir + d * (.26 + r() * .4) - Math.cos(dir) * .1, len * (.62 + r() * .16), t * .62); if (len > h * .08) grow((x0 + x1) / 2, (y0 + y1) / 2, dir + (r() < .5 ? -1 : 1) * (.6 + r() * .4), len * .55, t * .5); };
    for (const [a, b, d, e] of LIMBS) { const u = (d - a) * h, v = (e - b) * h; grow(x + d * h, y + e * h, Math.atan2(v, u), h * .105, h * .0125); snow.push([x + (a * .4 + d * .6) * h, y + (b * .42 + e * .58) * h, x + (a * .2 + d * .8) * h, y + (b * .2 + e * .8) * h - 2, x + d * h, y + e * h, h * .018]); }
    for (const [a, b, u, v, d, e, t] of snow) { p.s("#f7fafc", Math.max(.7, t * .62)); c.beginPath(); c.moveTo(a, Y(b) - t * .55); c.quadraticCurveTo(u, Y(v) - t * .6, d, Y(e) - t * .5); c.stroke(); } return;
  }
  }
  if (part === "wood") return;
  const [k, k2] = L.leaf;
  p.f(shade(k, .66)); for (const [a, b, q] of HEADS) p.dot(x + a * h + h * .02, y + low(b) * h + h * .03, q * h);
  p.f(k); for (const [a, b, q] of HEADS) p.dot(x + a * h, y + low(b) * h, q * h * .95);
  for (const [a, b, q] of HEADS) for (let i = 0; i < dabs * 2.4; i++) { const u = r() * TAU, d = Math.sqrt(r()) * q * h, ax = Math.cos(u) * d, ay = Math.sin(u) * d, up = -(ax * .5 + ay) / (q * h); p.f(up > .35 ? k2 : up > -.2 ? shade(k, 1.14) : shade(k, .78), .9); p.dot(x + a * h + ax * .96, y + low(b) * h + ay * .96, h * (.01 + r() * .013), h * (.007 + r() * .008), r() * 3); }
}

/* ---- the far shore, the near one, and the ground ---- */
const LAKE = -64;
function cabin(p, x, y, k = 1) {
  const { c, L } = p, w = 58 * k, h = 24 * k, wall = "#8a5a38", roof = "#5d3f36";
  p.fill("#6a6462", [[x + w * .66, y - h * 1.9], [x + w * .8, y - h * 1.9], [x + w * .8, y - h], [x + w * .66, y - h]]);
  p.fill(wall, [[x, y - h], [x + w, y - h], [x + w, y], [x, y]]); p.fill(shade(wall, .78), [[x + w * .62, y - h], [x + w, y - h], [x + w, y], [x + w * .62, y]]);
  p.s(shade(wall, .64), .8 * k); c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(x, y - (h * i) / 6); c.lineTo(x + w, y - (h * i) / 6); } c.stroke();
  p.fill(wall, [[x - 1, y - h], [x + w * .31, y - h * 1.92], [x + w * .62, y - h]]);
  p.fill(shade(roof, 1.1), [[x + w * .31, y - h * 2.05], [x + w * .92, y - h * 2.05], [x + w * 1.08, y - h * .9], [x + w * .66, y - h * .9]]); p.s(shade(roof, 1.5), 2 * k); p.poly([[x - 5 * k, y - h * .84], [x + w * .31, y - h * 2.05], [x + w * .67, y - h * .86]], true); c.stroke();
  if (L.snow) { p.fill("#f7fafc", [[x + w * .29, y - h * 2.16], [x + w * .93, y - h * 2.16], [x + w * 1.04, y - h * 1.2], [x + w * .84, y - h * 1.3], [x + w * .7, y - h * 1.16], [x + w * .58, y - h * 1.36]]); }
  const pane = (a, b, u, v) => { p.fill(L.lamps > .2 ? "#ffffff" : "#34435a", [[a, b], [a + u, b], [a + u, b + v], [a, b + v]]); if (L.lamps > .2) { c.globalAlpha = 1; c.fillStyle = "#ffcf7a"; c.fillRect(a, b, u, v); p.glow(a + u / 2, b + v / 2, 34 * k, .5); } p.s("#e9dcc2", .9 * k); c.strokeRect(a, b, u, v); c.beginPath(); c.moveTo(a + u / 2, b); c.lineTo(a + u / 2, b + v); c.stroke(); };
  pane(x + w * .1, y - h * .72, w * .16, h * .36); pane(x + w * .7, y - h * .72, w * .18, h * .36); p.fill("#5a3324", [[x + w * .36, y - h * .78], [x + w * .52, y - h * .78], [x + w * .52, y], [x + w * .36, y]]);
}
/* A lookout on its ridge, with somebody awake in it. */
function lookout(p, x, y, h) {
  const { c, L } = p, w = h * .3; p.s("#4a3a34", 1.6); c.beginPath();
  for (const d of [-1, 1]) { c.moveTo(x + d * w * .62, y); c.lineTo(x + d * w * .36, y - h * .7); }
  for (let i = 0; i < 3; i++) { const a = y - (h * .7 * i) / 3, b = y - (h * .7 * (i + 1)) / 3, u = w * (.62 - .26 * (i / 3)), v = w * (.62 - .26 * ((i + 1) / 3)); c.moveTo(x - u, a); c.lineTo(x + v, b); c.moveTo(x + u, a); c.lineTo(x - v, b); } c.stroke();
  p.fill("#6b4a38", [[x - w * .52, y - h * .7], [x + w * .52, y - h * .7], [x + w * .52, y - h * .9], [x - w * .52, y - h * .9]]); p.fill(L.snow ? "#f4f8fb" : "#4d3530", [[x - w * .72, y - h * .89], [x + w * .72, y - h * .89], [x, y - h * 1.08]]);
  if (L.lamps > .2) { c.globalAlpha = 1; c.fillStyle = "#ffd486"; c.fillRect(x - w * .38, y - h * .86, w * .76, h * .1); p.glow(x, y - h * .8, h * .62, .5); } else { p.f("#34435a"); c.fillRect(x - w * .38, y - h * .86, w * .76, h * .1); }
}
function lantern(p, x, y, k = 1, r = 90) {
  const { c, L } = p; p.s("#2b2b33", 1.4 * k); c.beginPath(); c.arc(x, y + 1 * k, 4 * k, Math.PI, 0); c.stroke(); p.f("#2b2b33"); c.fillRect(x - 5 * k, y + 1 * k, 10 * k, 3 * k); c.fillRect(x - 6 * k, y + 15 * k, 12 * k, 3 * k);
  if (L.lamps > .2) { c.globalAlpha = 1; c.fillStyle = "#ffe6a8"; } else p.f("#cfe0e2"); c.beginPath(); c.roundRect(x - 4.6 * k, y + 4 * k, 9.2 * k, 11 * k, 2 * k); c.fill(); p.s("#2b2b33", 1 * k); c.stroke();
  p.glow(x, y + 9 * k, r, .62);
}
function boat(p, x, y, k = 1) { const { c } = p; p.f("#0c1626", .22); p.dot(x, y + 5 * k, 38 * k, 4 * k); p.f("#a63a34"); c.beginPath(); c.moveTo(x - 36 * k, y - 9 * k); c.quadraticCurveTo(x - 28 * k, y + 6 * k, x - 14 * k, y + 6 * k); c.lineTo(x + 18 * k, y + 6 * k); c.quadraticCurveTo(x + 32 * k, y + 4 * k, x + 38 * k, y - 11 * k); c.quadraticCurveTo(x, y - 1 * k, x - 36 * k, y - 9 * k); c.fill(); p.s("#f0e2c4", 2 * k); c.beginPath(); c.moveTo(x - 36 * k, y - 9 * k); c.quadraticCurveTo(x, y - 1 * k, x + 38 * k, y - 11 * k); c.stroke(); p.s("#c99a62", 2 * k); c.beginPath(); c.moveTo(x - 6 * k, y - 8 * k); c.lineTo(x + 26 * k, y - 15 * k); c.stroke(); }

/* The water: the sky, and what stands over it, upside down, in bands that
   break more the nearer they come. */
function water(p, over, foot, glint) {
  const { c, L, half } = p, v = L.vars, deep = foot - LAKE, r = p.rand, g = c.createLinearGradient(0, LAKE, 0, foot);
  g.addColorStop(0, v["sky-3"]); g.addColorStop(.45, v.water); g.addColorStop(1, L.paint("#4f93b4")); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(-half, LAKE, half * 2, deep);
  /* Each band begins and ends on a whole pixel, since two that overlap would rule a line across the water. */
  const n = 30, res = over[0].res, snap = (i) => Math.round((LAKE + (i / n) * deep) * res) / res; for (const o of over) for (let i = 0; i < n; i++) {
    const t = i / n, y = snap(i), tall = snap(i + 1) - y, from = LAKE - ((i + 1) / n) * deep * 1.9, sway = Math.sin(i * 2.1) * (.4 + t * 5), k = o.res;
    c.globalAlpha = .72 * (1 - t * .62); if (from + o.top < 0 || tall <= 0) continue;
    c.save(); c.translate(0, y + tall); c.scale(1, -1); c.drawImage(o.cv, 0, (from + o.top) * k, o.cv.width, ((deep * 1.9) / n) * k, -o.W / 2 + sway, 0, o.W, tall); c.restore();
  }
  c.globalAlpha = 1;
  /* The light's path on it, the wind's lines, and lily pads by the shore. */
  if (glint !== null) for (let i = 0; i < 26; i++) { const t = (i + r()) / 26, l = (3 + t * 26) * (.4 + r()); c.fillStyle = L.night ? "#fdf2d4" : "#ffffff"; c.globalAlpha = .62 * (1 - t * .6); p.dot(glint + (r() - .5) * (6 + t * 40), LAKE + 2 + t * deep, l, .6 + t * 1.1); }
  c.strokeStyle = v.glint; for (let i = 0; i < half / 9; i++) { const t = r() ** 1.5, y = LAKE + 2 + t * deep, x = (r() - .5) * half * 2, l = 6 + t * 30; c.globalAlpha = .1 + r() * .24; c.lineWidth = .8 + t * .8; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 1.6, x + l, y); c.stroke(); }
}

const GRASS = { spring: ["#7da552", "#a7ca70", "#567f3c"], summer: ["#6b9640", "#93b956", "#487030"], fall: ["#9d8242", "#c9a753", "#77602f"], winter: ["#dbe6ef", "#ffffff", "#b3c5d8"] };
/* Tufts of grass, larger as they come near, or drifts of snow. */
function sward(p, at, to, n, lit) {
  const { c, L, half, rand: r } = p, [k, k2, k3] = GRASS[L.season];
  for (let i = 0; i < n; i++) {
    const t = (i + r()) / n, x = (r() - .5) * half * 2, y = at(x) + 3 + t ** 1.3 * (to - at(x)), s = 5 + t * 10;
    if (L.snow) { p.f(r() < .6 ? k2 : k3, r() < .6 ? .75 : .34); p.dot(x, y, 14 + r() * 34 * (.5 + t), 1.2 + t * 2.4); continue; }
    p.s([k, k2, k3][Math.floor(r() * 3)], .9 + t * .8, .8); c.beginPath(); for (let j = -2; j <= 2; j++) { c.moveTo(x + j * 1.5, y); c.quadraticCurveTo(x + j * 1.8, y - s * .6, x + j * s * .28 + s * .08, y - s * (1 - Math.abs(j) * .16)); } c.stroke();
    if (r() < .13 && lit) { p.f(L.season === "fall" ? ["#cf6a2c", "#e2a53f"][i % 2] : ["#fff6e2", "#f0c04a", "#d9738a", "#8f86d0"][i % 4], .95); const fx = x + s * .5, fy = y - s * 1.05; if (L.season === "fall") p.dot(fx, y, 4, 2, r() * 3); else for (let q = 0; q < 5; q++) p.dot(fx + Math.cos(q * 1.257) * s * .13, fy + Math.sin(q * 1.257) * s * .13, s * .1); }
  }
}
function reeds(p, x, y, n) { const { c, rand: r } = p; for (let i = 0; i < n; i++) { const a = x + (r() - .5) * n * 5, h = 16 + r() * 22; p.s(p.L.snow ? "#a08a5e" : ["#5f8143", "#7fa055"][i % 2], 1.5); c.beginPath(); c.moveTo(a, y); c.quadraticCurveTo(a + 1, y - h * .6, a + 5 * (r() - .3), y - h); c.stroke(); if (i % 3 === 0) { p.f("#6b4428"); p.dot(a + 1, y - h, 1.9, 5); } } }
function rock(p, x, y, w) { const h = w * .62; p.f("#0b0f1c", .2); p.dot(x, y + 1, w * .66, w * .12); p.fill("#8d8b88", [[x - w * .5, y], [x - w * .42, y - h * .56], [x - w * .1, y - h], [x + w * .28, y - h * .82], [x + w * .52, y - h * .3], [x + w * .5, y]]); p.fill("#b6b3ad", [[x - w * .42, y - h * .56], [x - w * .1, y - h], [x + w * .28, y - h * .82], [x + w * .04, y - h * .54], [x - w * .2, y - h * .34]]); p.fill("#6b6a70", [[x + w * .04, y - h * .54], [x + w * .28, y - h * .82], [x + w * .52, y - h * .3], [x + w * .5, y], [x + w * .16, y]]); if (p.L.snow) p.fill("#f7fafc", [[x - w * .4, y - h * .7], [x - w * .1, y - h * 1.12], [x + w * .32, y - h * .92], [x + w * .1, y - h * .8], [x - w * .12, y - h * .84]]); }

/* Where the near shore stands, which is lowest behind the camp. */
export const bankOf = (mid) => (x) => 34 * Math.exp(-(((x - mid) / 400) ** 2)) + 6 * Math.sin(x / 120 + .6) - 2;
/* All of it, for a width in units, plane by plane, with a rest before
   each, so that a key pressed meanwhile is never kept waiting. `o.fireAt` is where the fire stands,
   `o.cabin` where the cabin does, `o.light` the moon or the sun. */
export async function scenery(L, o, rest) {
  const { W, res } = o, bankAt = bankOf(o.mid), fire = o.fire ? .9 : 0, out = {}, put = async (name, top, deep, seed, draw, w = W) => { await rest(); out[name] = plane(w, top, deep, res, L, seed, draw); };
  const seen = (x, m = 80) => Math.abs(x) < W / 2 + m, deepSnow = { winter: .66, spring: .4, summer: .24, fall: .36 }[L.season];
  await put("clouds", 460, 0, 5, (p) => { for (let i = 0, n = { cloud: 10, rain: 11, snow: 10, fog: 6, wind: 6 }[o.weather] || 4; i < n; i++) cloud(p, -1380 + (i * 2800) / n + p.rand() * 90 + 60, -300 - p.rand() * 90, 40 + p.rand() * 44); }, W + 260);
  await put("far", 370, 40, 11, (p) => {
    p.far = .6; for (const [x, h, w] of [[-1310, 236, 300], [-960, 262, 330], [-620, 226, 300], [-90, 250, 330], [230, 330, 400], [640, 240, 300], [980, 286, 340], [1340, 240, 320]]) if (seen(x, w)) mountain(p, x, h, w, deepSnow + .06, "#5a7192", "#8ea4be");
    p.mist(-200, 20, .6);
    p.far = .38; for (const [x, h, w] of [[-1160, 190, 300], [-420, 292, 350], [440, 176, 280], [820, 226, 320], [1200, 184, 300]]) if (seen(x, w)) mountain(p, x, h, w, deepSnow - .08, "#50698a", "#8398b0");
    p.mist(-170, 10, .8);
  });
  await put("ridge", 220, 40, 3, (p) => {
    const { c, rand: r, half } = p;
    for (const [far, base, amp, seed, k, h, n] of [[.62, 98, 24, 3, "#4f7f72", 26, 1.05], [.42, 66, 15, 8, "#3d6b58", 34, 1.5]]) {
      p.far = far; const at = (x) => -(base + amp * Math.sin(x / 250 + seed) + amp * .5 * Math.sin(x / 97 + seed * 2)) + Math.max(0, 1 - Math.abs(x - 60) / 330) * base * .36;
      if (far > .5) lookout(p, o.narrow ? -205 : 250, at(o.narrow ? -205 : 250) + 4, 62);
      p.f(k); c.beginPath(); c.moveTo(-half, 40); for (let x = -half; x <= half + 8; x += 8) c.lineTo(x, at(x)); c.lineTo(half, 40); c.fill();
      for (let i = 0; i < half * 2 / 7 * n; i++) { const x = (r() - .5) * half * 2, t = r(); speck(p, x, at(x) + 3 + t * 34, h * (.6 + r() * .6), t > .5 ? k : shade(k, .92)); }
      p.mist(-base - 14, -base + 62, far > .5 ? .85 : .6);
    }
  });
  await put("shore", 200, 40, 17, (p) => {
    const { c, rand: r, half } = p, cx = o.cabin; p.far = .24;
    const bank = (x) => LAKE - 5 - 5 * Math.sin(x / 130 + 1) - Math.min(16, Math.abs(x - 40) * .02);
    p.f(GRASS[L.season][2]); c.beginPath(); c.moveTo(-half, LAKE); for (let x = -half; x <= half + 10; x += 10) c.lineTo(x, bank(x)); c.lineTo(half, LAKE); c.fill();
    for (let i = 0; i < half / 7; i++) { const x = (r() - .5) * half * 2, a = Math.abs(x - 20); if (Math.abs(x - cx - 28) < 52) continue; if (i % 6 === 2) broad(p, x, bank(x) + 4, 44 + r() * 20, 3); else speck(p, x, bank(x) + 5, 30 + r() * 26 + Math.min(34, a * .07), i % 2 ? "#33604c" : "#2a5344"); }
    cabin(p, cx, LAKE - 4, 1); p.f(GRASS[L.season][0]); c.beginPath(); c.moveTo(-half, LAKE); for (let x = -half; x <= half + 14; x += 14) c.lineTo(x, LAKE - 2.4 - 2 * Math.sin(x / 40)); c.lineTo(half, LAKE); c.fill();
    p.warm(cx + 28, LAKE - 10, 110, .4);
  });
  await put("lake", 80, 60, 29, (p) => { water(p, [out.far, out.ridge, out.shore], 60, o.light); });
  /* The same water again, shown in bands that slide (foot.css), so that what stands in it breaks and mends. */
  { const cv = document.createElement("canvas"), l = out.lake, box = document.createElement("div"); cv.width = l.cv.width; cv.height = l.cv.height; cv.getContext("2d").drawImage(l.cv, 0, 0); box.className = "foot-bands"; box.style.cssText = `left:50%;margin-left:${-W / 2}px;bottom:-60px;width:${W}px;height:140px`; cv.style.cssText = `width:${W}px;height:140px`; box.append(cv); out.ripple = { cv: box }; }
  out.boat = plane(50, 14, 10, res, L, 30, (p) => boat(p, 0, 0, .46), o.cabin - 34, LAKE + 12);
  await put("trees", 300, 40, 41, (p) => {
    const { rand: r } = p; p.far = .1;
    const list = []; for (let i = 0; i < 64; i++) { const x = -1490 + i * 47 + r() * 24, a = Math.abs(x - o.mid); if (a > 300 && seen(x)) list.push([x, a, i, r()]); else { r(); } }
    for (const [x, a, i, q] of list) { if (i % 5 === 3 && a > 360) broad(p, x, bankAt(x) + 10, 130 + q * 50, 9); else pine(p, x, bankAt(x) + 12, 104 + q * 84 - Math.max(0, 440 - a) * .2, i % 2 ? "#2f5c48" : "#376650"); }
    p.warm(o.fireAt, 60, 470, .34 * fire);
  });
  await put("ground", 60, 330, 31, (p) => {
    const { c, half, rand: r } = p, v = L.vars, G = GRASS[L.season];
    const g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, L.paint(G[1])); g.addColorStop(.3, L.paint(G[0])); g.addColorStop(1, v["land-2"]);
    /* A strip of shingle where the water stops. */
    const edge = (d) => { c.beginPath(); c.moveTo(-half, 330); for (let x = -half; x <= half + 8; x += 8) c.lineTo(x, bankAt(x) + d); c.lineTo(half, 330); c.closePath(); };
    p.f(L.snow ? "#b9c9da" : "#b9a27c"); edge(-5); c.fill(); p.f(L.snow ? "#eef4f9" : "#d9c49a"); edge(-2.6); c.fill(); c.globalAlpha = 1; c.fillStyle = g; edge(2); c.fill();
    sward(p, bankAt, 176, W / 4.2, true);
    for (const [x, y, w] of [[-420, 60, 30], [330, 50, 26], [-690, 80, 40], [700, 74, 36], [1010, 60, 40], [-1040, 70, 34]]) rock(p, x, y, w);
    p.warm(o.fireAt, o.fireY, 430, .78 * fire, "255,150,66", 190);
    /* The words stand on the last of it. */
    const h = c.createLinearGradient(0, 120, 0, 190); h.addColorStop(0, v["land-2"] + "00"); h.addColorStop(1, v["land-2"]); c.globalAlpha = 1; c.fillStyle = h; c.fillRect(-half, 120, half * 2, 210);
  });
  /* What moves on the ground (foot.css): the water's edge as it laps, two rows of grass, and the reeds, each
     standing on its own x 0, y 0. */
  await rest(); const near = (x) => bankAt(x) + 3, left = o.mid - (o.narrow || W < 1200 ? 262 : 330);
  out.lap = plane(W, 12, 46, res, L, 71, (p) => { const { c, rand: r } = p; for (let i = 0; i < W / 26; i++) { const x = (r() - .5) * W, l = 8 + r() * 26; c.strokeStyle = "#ffffff"; c.globalAlpha = (L.night ? .16 : .5) * (.5 + r() * .5); c.lineWidth = 1 + r(); c.beginPath(); c.moveTo(x - l, bankAt(x - l) - 6.500); c.quadraticCurveTo(x, bankAt(x) - 7.500 - r() * 2, x + l, bankAt(x + l) - 6.500); c.stroke(); } });
  for (const [name, y, size, seed] of [["blades1", 60, 11, 72], ["blades2", 102, 15, 73]]) out[name] = plane(W, 34, 10, res, L, seed, (p) => {
    const { c, rand: r } = p, G = GRASS[L.season]; if (L.snow) return;
    for (let i = 0; i < W / 24; i++) { const x = (r() - .5) * W, y0 = (r() - .5) * 9, h = size * (.8 + r() * .7); p.s(G[Math.floor(r() * 3)], 1.500); c.beginPath(); for (let j = -2; j <= 2; j++) { c.moveTo(x + j * 1.700, y0); c.quadraticCurveTo(x + j * 2, y0 - h * .6, x + j * h * .27, y0 - h * (1 - Math.abs(j) * .15)); } c.stroke(); }
    if (fire) p.warm(o.fireAt, o.fireY - y, 400, .5, "255,150,66");
  }, 0, y);
  out.reeds1 = plane(110, 50, 8, res, L, 74, (p) => reeds(p, 0, 0, 13), o.mid + 250, near(o.mid + 250)); out.reeds2 = plane(110, 50, 8, res, L, 75, (p) => reeds(p, 0, 0, 14), left, near(left));
  if (W > 1560) await put("near", 420, 60, 47, (p) => { for (const [x, h] of [[-1260, 340], [-1030, 280], [-880, 370], [880, 350], [1050, 280], [1240, 370]]) if (seen(x, 100)) pine(p, x, 46, h, "#284f3e"); });
  return out;
}

/* What stands about the camp: an old oak with lanterns in it, a string of
   lamps, the tent, the wood, and the tripod. y is 0 where the tent stands. */
export function yard(L, o) {
  return plane(1160, 520, 80, o.res, L, 61, (p) => {
    const { c, rand: r } = p, fire = o.fire ? 1 : 0, fy = -18, blob = (x, y, rx, ry) => { c.globalAlpha = L.night ? .34 : .2; c.fillStyle = "#0b0f1c"; p.dot(x, y, rx, ry); };
    blob(-326, 4, 90, 10); broad(p, -332, 4, 404, 22, "wood", o.narrow ? FIT : 1);
    if (fire) p.warm(122, -40, 560, .42, "255,146,64");
    for (const [x, y, d] of LANTERNS) p.glow(x, y + d + 13, 100, .3);
    p.f("#5b3d2a"); c.fillRect(234, -226, 7, 236); p.f("#8f6745"); c.fillRect(234, -226, 2.4, 236); blob(238, 9, 16, 3);
    /* Split wood, stacked. */
    blob(-352, 6, 60, 6); for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) { const x = -396 + i * 16 + row * 8, y = -5 - row * 14; p.f("#6b4630"); p.dot(x, y, 8, 7.4); p.f("#d3a670"); p.dot(x, y, 6.4, 5.9); p.s("#a87a4a", .9); c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.stroke(); } if (L.snow) { p.f("#f7fafc"); c.beginPath(); c.moveTo(-392, -40); c.quadraticCurveTo(-352, -58, -320, -40); c.quadraticCurveTo(-352, -44, -392, -40); c.fill(); }

    tent(p, fire, blob);

    /* The tripod and the kettle, lit from below. */
    blob(122, 6, 86, 12); p.s("#5d3f2b", 6.5); c.beginPath(); c.moveTo(60, 8); c.lineTo(126, -158); c.moveTo(186, 8); c.lineTo(118, -158); c.moveTo(122, -150); c.lineTo(136, -6); c.stroke(); p.s("#a57850", 2); c.beginPath(); c.moveTo(58.6, 7); c.lineTo(124, -156); c.moveTo(184, 7); c.lineTo(117, -156); c.stroke();
    p.s("#c9b48c", 3.4); c.beginPath(); for (const y of [-150, -146, -142]) { c.moveTo(114, y); c.lineTo(130, y - 2); } c.stroke();
    /* The crate, its mug, and the stump with the ax in it. */
    /* A keyboard has the crate to itself, and friends have the stump's place. */
    if (o.board) crate(p, -262, -36, 104, 42); else {
    crate(p, -254, -34, 66, 38); p.f("#c8372d"); c.beginPath(); c.roundRect(-237, -52, 18, 18, 2.4); c.fill(); p.f("#ffffff", .22); c.fillRect(-235, -51, 3, 16); p.s("#c8372d", 3); c.beginPath(); c.arc(-218, -43, 5, -1.3, 1.3); c.stroke(); lantern(p, -203, -53, 1.05, 100);
    }
    if (!o.mates) {
    blob(278, 8, 34, 5); p.f("#6b4630"); c.beginPath(); c.moveTo(258, -18); c.lineTo(298, -18); c.quadraticCurveTo(299, 0, 307, 9); c.lineTo(250, 9); c.quadraticCurveTo(257, 0, 258, -18); c.fill(); p.f("#d3a670"); p.dot(278, -18, 20, 6); p.s("#a87a4a", 1); for (const q of [6, 12]) { c.beginPath(); c.ellipse(278, -18, q, q * .3, 0, 0, TAU); c.stroke(); } p.s("#a57850", 4); c.beginPath(); c.moveTo(280, -24); c.lineTo(304, -62); c.stroke(); p.fill("#9aa3ad", [[270, -26], [278, -38], [289, -31], [282, -19]]); p.fill("#d5dce2", [[270, -26], [272, -29], [284, -20], [282, -19]]); if (L.snow) { p.f("#f7fafc"); p.dot(272, -20, 12, 3); }
    }
    if (fire) p.warm(122, fy, 330, .5, "255,150,66", 120);
  });
}
/* What hangs about the camp and moves in the air. Each is a picture of its
   own that turns about the point it hangs by, which is its x 0, y 0. The
   places are the yard's. */
const LANTERNS = [[-243, -190, 26], [-428, -196, 24], [-188, -206, 20]];
export const HANGS = { canopy: [-332, -178], ...Object.fromEntries(LANTERNS.map(([x, y], i) => [`lantern${i + 1}`, [x, y]])), sheen: [-60, 0], flap1: [-150, -120], flap2: [-150, -120], string: [1, -237], kettle: [122, -142], tufts: [0, 9] };
export async function hangings(L, o, rest) {
  const out = {}, WARMTH = "255,146,64";
  if (L.leaf) out.canopy = plane(470, 280, 140, o.res, L, 61, (p) => {
    broad(p, 0, 182, 404, 22, "leaf", o.narrow ? FIT : 1); if (o.fire) p.warm(454, 138, 600, .3, WARMTH);
    for (const [x, y, d] of LANTERNS) p.warm(x + 332, y + d + 191, 86, .34);
    p.warm(110, -50, 90, .2);
  });
  await rest();
  /* A string of small lamps from the oak to the pole. */
  out.string = plane(560, 70, 110, o.res, L, 62, (p) => {
    const { c } = p, n = 18, many = o.feast === "lights", at = (t) => [-236 + 472 * t, -18 + 35 * t + 136 * t * (1 - t)];
    p.s("#2b2b33", 1.3); c.beginPath(); for (let i = 0; i <= 24; i++) { const q = at(i / 24); i ? c.lineTo(...q) : c.moveTo(...q); } c.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = at((i + .5) / n), k = many ? ["#ff7a66", "#ffd982", "#7fdccf", "#ffb3c6"][i % 4] : "#ffe0a0"; p.f("#2b2b33"); c.fillRect(x - 1.4, y, 2.8, 3); if (L.lamps > .2) { c.globalAlpha = 1; c.fillStyle = k; } else p.f(many ? k : "#fff3da"); p.dot(x, y + 5.6, 3.1, 3.6); p.glow(x, y + 5, 34, .5, many ? [1, 3, 5].map((q) => parseInt(k.slice(q, q + 2), 16)).join() : WARM); }
  });
  /* The kettle on its chain, the tent's two flaps, the light that crosses its long side as the cloth fills, and
     the grass at the feet of things. */
  out.kettle = plane(110, 12, 90, o.res, L, 66, (p) => { const { c } = p, fire = o.fire; c.translate(-122, 142); p.s("#33333d", 2); c.setLineDash([4, 2.4]); c.beginPath(); c.moveTo(122, -142); c.lineTo(122, -122); c.stroke(); c.setLineDash([]);
    p.s("#33333d", 3.4); c.beginPath(); c.moveTo(104, -102); c.quadraticCurveTo(122, -138, 140, -102); c.stroke(); const pot = c.createLinearGradient(98, 0, 146, 0); pot.addColorStop(0, L.paint("#8b8a96")); pot.addColorStop(.35, L.paint("#565562")); pot.addColorStop(1, L.paint("#33323c")); c.globalAlpha = 1; c.fillStyle = pot; c.beginPath(); c.moveTo(101, -103); c.lineTo(143, -103); c.quadraticCurveTo(155, -76, 143, -68); c.lineTo(103, -68); c.quadraticCurveTo(90, -76, 101, -103); c.fill(); c.beginPath(); c.moveTo(143, -94); c.lineTo(159, -104); c.lineTo(163, -98); c.lineTo(148, -82); c.fill(); p.f("#6d6c79"); p.dot(122, -103, 21, 3.6); p.f("#33333d"); p.dot(122, -109, 3.4);
    if (fire) { c.globalAlpha = 1; const u = c.createLinearGradient(0, -90, 0, -66); u.addColorStop(0, "rgba(255,140,60,0)"); u.addColorStop(1, "rgba(255,140,60,.62)"); c.fillStyle = u; c.beginPath(); c.moveTo(97, -88); c.lineTo(149, -88); c.quadraticCurveTo(150, -73, 143, -68); c.lineTo(103, -68); c.quadraticCurveTo(95, -73, 97, -88); c.fill(); } });
  await rest();
  const cloth = (d, k) => (p) => { const { c } = p; c.translate(150, 120); p.f(k); c.fill(new Path2D(d)); c.translate(-150, -120); p.warm(0, 96, 120, .3); };
  out.flap1 = plane(130, 6, 136, o.res, L, 67, cloth("M-150-120Q-157-60-204 7H-184Q-154-54-150-120Z", "#fbe0a6")); out.flap2 = plane(130, 6, 136, o.res, L, 68, cloth("M-150-120Q-142-60-96 7H-112Q-146-54-150-120Z", "#b98a3e"));
  out.sheen = plane(230, 150, 10, o.res, L, 69, (p) => { const { c } = p, g = c.createRadialGradient(40, -70, 8, 40, -70, 78); g.addColorStop(0, `rgba(255,240,205,${L.night ? .16 : .42})`); g.addColorStop(1, "rgba(255,240,205,0)"); c.translate(60, 0); c.clip(new Path2D("M-146-140Q-76-122-3-128Q22-60 46 6H-94Q-116-70-146-140Z")); c.translate(-60, 0); c.fillStyle = g; c.fillRect(-110, -150, 230, 160); });
  out.tufts = plane(860, 26, 12, o.res, L, 70, (p) => { p.c.translate(0, -9); sward2(p, p.rand); p.c.translate(0, 9); if (o.fire) p.warm(122, -8, 330, .5, "255,150,66"); });
  LANTERNS.forEach(([, , d], i) => { out[`lantern${i + 1}`] = plane(180, 70, 130, o.res, L, 63 + i, (p) => { const { c } = p; p.s("#2b2b33", 1.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, d); c.stroke(); lantern(p, 0, d + 4, 1.05, 80); }); });
  return out;
}
function crate(p, x, y, w, h) { const { c } = p; for (let i = 0; i < 3; i++) { const a = y + (h * i) / 3; p.f(["#a4764c", "#94673f", "#875b37"][i]); c.fillRect(x, a, w, h / 3 - 1.4); p.f("#c99a68"); c.fillRect(x, a, w, 1.5); p.s("#6f4a2e", .8, .8); c.beginPath(); c.moveTo(x + 14, a + 6); c.quadraticCurveTo(x + w * .5, a + 4, x + w - 14, a + 7); c.stroke(); } p.f("#5b3d2a"); c.fillRect(x, y + h - 1.6, w, 1.6); for (const a of [x + 3, x + w - 11]) { p.f("#7a5233"); c.fillRect(a, y, 8, h); p.f("#b5855a"); c.fillRect(a, y, 1.6, h); p.f("#33333d"); for (const b of [.16, .5, .84]) p.dot(a + 4, y + h * b, 1); } if (p.L.snow) { p.f("#f7fafc"); c.beginPath(); c.roundRect(x - 2, y - 3, w + 4, 4.6, 2.3); c.fill(); } }
/* Grass at the feet of things, so that nothing floats. */
function sward2(p, r) { const { c, L } = p, G = GRASS[L.season]; for (const [a, b] of [[-420, -260], [-226, -196], [-60, 60], [180, 320]]) for (let x = a; x < b; x += 7 + r() * 9) { const y = 6 + r() * 5, s = 6 + r() * 7; if (L.snow) { p.f(G[1], .9); p.dot(x, y, 9, 2.6); continue; } p.s(G[Math.floor(r() * 3)], 1.4); c.beginPath(); for (let j = -1; j <= 1; j++) { c.moveTo(x + j * 1.6, y); c.quadraticCurveTo(x + j * 2, y - s * .6, x + j * s * .34, y - s); } c.stroke(); } }
/* The tent: a front with two flaps, a long side with its folds, and a lamp
   in it at night, so that the cloth itself glows. */
function tent(p, fire, blob) {
  const { c, L } = p, lit = L.lamps, path = (d, k, a = 1) => { p.f(k, a); c.fill(new Path2D(d)); };
  blob(-60, 6, 190, 13);
  p.s("#e6d3a8", 1.6); c.beginPath(); c.moveTo(-150, -148); c.lineTo(-272, 8); c.moveTo(-2, -134); c.lineTo(86, 10); c.stroke(); p.s("#5b3d2a", 4); c.beginPath(); c.moveTo(-275, 2); c.lineTo(-268, 13); c.moveTo(89, 3); c.lineTo(82, 14); c.stroke();
  p.s("#6b4630", 5); c.beginPath(); c.moveTo(-150, -162); c.lineTo(-150, -140); c.moveTo(-2, -146); c.lineTo(-2, -128); c.stroke();
  const side = new Path2D("M-150-147Q-76-128-2-133Q24-62 50 7H-96Q-118-72-150-147Z"), g = c.createLinearGradient(-90, -140, -30, 10); g.addColorStop(0, L.paint("#e6b45c")); g.addColorStop(.55, L.paint("#cb9340")); g.addColorStop(1, L.paint("#a2712d")); c.globalAlpha = 1; c.fillStyle = g; c.fill(side);
  c.save(); c.clip(side);
  if (lit > .2) { const q = c.createRadialGradient(-84, -40, 6, -84, -40, 130); q.addColorStop(0, `rgba(255,196,104,${.78 * lit})`); q.addColorStop(1, "rgba(255,170,80,0)"); c.fillStyle = q; c.fillRect(-160, -160, 230, 180); }
  if (fire && L.night) { const q = c.createLinearGradient(56, 0, -60, -30); q.addColorStop(0, "rgba(255,142,62,.58)"); q.addColorStop(1, "rgba(255,142,62,0)"); c.fillStyle = q; c.fillRect(-160, -160, 230, 180); }
  p.s("#8d6026", 1.5, .75); for (const t of [.27, .52, .77]) { c.beginPath(); c.moveTo(-150 + 148 * t, -140 + 8 * t); c.quadraticCurveTo(-118 + 146 * t, -66, -96 + 146 * t, 8); c.stroke(); } p.s("#f6d28e", 1, .55); for (const t of [.27, .52, .77]) { c.beginPath(); c.moveTo(-148 + 148 * t, -140 + 8 * t); c.quadraticCurveTo(-116 + 146 * t, -66, -94 + 146 * t, 8); c.stroke(); }
  path("M-150-147Q-76-128-2-133L4-118Q-70-112-143-129Z", "#f3cb7c", .8); path("M-100-4Q-30-10 48 0V12H-100Z", "#7e5522", .7); p.s("#7e5522", 1, .6); c.setLineDash([3, 3]); c.strokeRect(-24, -72, 24, 22); c.setLineDash([]); path("M-24-72h24v22h-24Z", "#b8493c", .85);
  c.restore();
  path("M-150-147Q-168-70-232 7H-88Q-128-72-150-147Z", "#f3cd84"); path("M-150-147Q-140-70-88 7H-108Q-142-66-150-147Z", "#d9a650");
  path("M-150-118Q-160-48-188 7H-112Q-140-48-150-118Z", "#2c2430");
  if (lit > .2) { const q = c.createLinearGradient(0, -110, 0, 8); q.addColorStop(0, `rgba(255,186,92,${.55 * lit})`); q.addColorStop(1, `rgba(255,224,150,${.98 * lit})`); c.globalAlpha = 1; c.fillStyle = q; c.fill(new Path2D("M-150-112Q-159-46-184 7H-116Q-141-46-150-112Z")); path("M-178 7Q-170-14-146-11Q-124-13-120 7Z", "#4c6fb5", .9); path("M-178 7Q-172-10-160-10Q-154-2-156 7Z", "#f3e8d2", .9); }
  p.glow(-150, -30, 120, .42);
  if (L.snow) { path("M-158-147Q-150-162-138-151Q-70-136-4-141Q8-139 13-118Q2-112-6-120Q-20-112-36-119Q-58-112-78-121Q-98-114-116-127Q-130-122-140-134Q-150-128-158-147Z", "#f7fafc"); path("M-138-140Q-70-124 6-126L8-119Q-6-120-20-117Q-70-114-138-131Z", "#c9d8e8", .7); }
}
