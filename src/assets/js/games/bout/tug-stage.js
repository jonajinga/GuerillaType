/* The stage of Tug of War: two sides of the players' own gorillas on one
   rope over the ford (ford.js). It knows nothing of the rules: it is told
   where the rope is, how far off each side's line is, and what each person
   landed.

   HOW THE SCORE IS SEEN. The river is the line. The front puller of each
   side stands as far from the water as the rope may still go, and when the
   rules bring the lines in, the river rises to meet them. So who is near
   the edge is winning or losing at a glance, with no figure to read. A pull
   won puts a pennant on that side's pole.

   A PULLER is the person's own picture, standing braced on a rope
   (lib/og/figure.js, pose "pull"), cut at the hips into a leg behind, all
   above, and a leg before. The legs stay planted while the rest leans by any
   amount, and the rope runs through the fists wherever they are.

   TWO SHEETS: the place, painted once, and one for all that moves, since rope,
   fists, and river touch everywhere. How sharp each is, and what a slow device
   gives up and has back, is scenery/sharp.js: first every second frame, then
   the moving sheet goes to 1.5 and is drawn in one frame of three. */
import { canvas, css, mix, tint, clamp, lerp, ease, TAU, ell, poly } from "./lit.js";
import { sparks } from "./sparks.js";
import { createSharp, quick, LEAST } from "../scenery/sharp.js";
const PAPER = "#f1ead8", FACES = ["surprised", "tired", "calm"];

/* The head of the figure seen from the front, cut from it with its neck. */
function headsOf(person, px) {
  const kept = {}; const one = (face) => { const made = person.figureOf({ view: "front", pose: "sit", face, turn: "right" }); if (!made) return Promise.resolve(); return new Promise((done) => { const im = new Image(); im.onerror = () => done(); im.onload = () => { const [bx, by, bw, bh] = made.box, u = px / 180, w = 250 * u, h = 226 * u, X = 137, Y = 26, cv = canvas(w, h), c = cv.getContext("2d"); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, (214 - Y) * u); c.lineTo((306 - X) * u, (214 - Y) * u); c.quadraticCurveTo((260 - X) * u, (262 - Y) * u, (204 - X) * u, (214 - Y) * u); c.lineTo(0, (214 - Y) * u); c.closePath(); c.clip(); c.drawImage(im, (bx - X) * u, (by - Y) * u, bw * u, bh * u);
    const rim = canvas(w, h), q = rim.getContext("2d"); q.drawImage(cv, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#ffe2a8"; q.fillRect(0, 0, w, h); const out = canvas(w, h), o = out.getContext("2d"), e = Math.max(1, px / 26); o.globalAlpha = 0.9; o.drawImage(rim, e * 0.6, -e); o.globalAlpha = 1; o.drawImage(cv, 0, 0); kept[face] = { cv: out, cx: (made.points.head[0] - X) * u, cy: (made.points.head[1] - Y) * u, w: out.width, h: out.height }; done(); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(made.svg); }); };
  return { ready: Promise.all(FACES.map(one)), get: (f) => kept[f] || kept.calm };
}

/* The figure braced on the rope, in parts. `u` is px to one of its units. */
const HIP = [248, 338], GRIP = [416, 262], FRONT = [360, 456], HIGH = 396, FALL = ["calm", "determined", "surprised"];
const picture = (svg) => new Promise((done) => { const im = new Image(); im.onload = () => done(im); im.onerror = () => done(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
function braced(person, turn, u) {
  const parts = {}, left = turn === "left"; let box = [-40, -24, 560, 488];
  /* Its edges take a little light, so that dark figures close together part. */
  async function paint(svg, name) {
    const im = await picture(svg); if (!im) return; const e = Math.max(1, u * 5), m = Math.ceil(e) + 1, w = Math.ceil(box[2] * u), h = Math.ceil(box[3] * u), a = canvas(w, h), out = canvas(w + m * 2, h + m * 2), c = a.getContext("2d"), o = out.getContext("2d");
    c.drawImage(im, 0, 0, w, h); const edge = canvas(w, h), q = edge.getContext("2d"); q.drawImage(a, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#ffe2a8"; q.fillRect(0, 0, w, h);
    o.globalAlpha = 0.85; for (const [x, y] of [[0.7, -1], [-0.7, -0.7]]) o.drawImage(edge, m + x * e, m + y * e); o.globalAlpha = 1; o.drawImage(a, m, m); parts[name] = { cv: out, m };
  }
  const cut = (svg, keep) => { const d = new DOMParser().parseFromString(svg, "image/svg+xml"), up = d.querySelector('[data-part="upper"]'); if (!up) return null; const all = [...up.parentNode.children], at = all.indexOf(up); all.forEach((x, i) => { if (Math.sign(i - at) !== keep) x.remove(); }); return new XMLSerializer().serializeToString(d); };
  const made = (face) => person.figureOf({ view: "side", pose: "pull", lean: 0, face, turn });
  async function face(f) { const p = made(f); if (!p) return; box = p.box; const s = cut(p.svg, 0); if (s) await paint(s, f); }
  const first = (async () => { const p = made("calm"); if (!p) return; box = p.box; await Promise.all([[-1, "behind"], [0, "calm"], [1, "before"]].map(([k, n]) => { const s = cut(p.svg, k); return s && paint(s, n); })); })();
  /* What is seldom needed comes after, and until then the calm face stands in. */
  let glad = null; first.then(async () => { for (const f of FALL.slice(1)) await face(f); const p = person.figureOf({ view: "front", pose: "throw", face: "proud", turn: "right" }), im = p && (await picture(p.svg)); if (im) { const w = Math.ceil(p.box[2] * u), h = Math.ceil(p.box[3] * u), cv = canvas(w, h); cv.getContext("2d").drawImage(im, 0, 0, w, h); glad = { cv, x: (p.points.feet[0] - p.box[0]) * u, y: (p.points.feet[1] - p.box[1]) * u }; } });
  const flip = ([x, y]) => (left ? [box[0] * 2 + box[2] - x, y] : [x, y]);
  return { ready: first, get glad() { return glad; }, u, get box() { return box; }, flip, dir: left ? -1 : 1, get: (n) => parts[n] || parts.calm, has: () => !!parts.calm };
}

export function createTugStage(host, { place, players, reduced = false, colors = ["#2f6fd0", "#d8642a"], dprMost = 3 }) {
  const layer = (z, mark) => { const c = document.createElement("canvas"); c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:${z}`; c.setAttribute("aria-hidden", "true"); c.dataset.sharp = mark; host.append(c); return c; };
  const sharp = createSharp(); if (!quick()) sharp.begin(2);
  const ground = layer(0, "ground"), main = layer(1, "near"), near = document.createElement("canvas"), g = main.getContext("2d"), fx = sparks(180), size = players.length / 2;
  let at = 0, w = 0, h = 0, dpr = 1, res = 1, wait = 0, L = null, t = 0, rope = 0, ropeV = 0, ropeTo = 0, line = 5, lineTo = 5, tense = 0.3, won = [0, 0], took = -1, tookT = 0, onEdge = 0, ended = "", stepT = [9, 9];
  const Q = players.map((o, i) => ({ ...o, i, side: i < size ? 0 : 1, place: i < size ? i : i - size, lean: 0.4, leanV: 0, slip: 0, slide: 0, grip: 0, face: "calm", faceT: 0, wet: 0, joy: 0, foot: Math.random() * 3, landed: 9 }));

  function resize(nw, nh) {
    if (!nw || !nh || (nw === w && nh === h)) return Promise.resolve(); w = nw; h = nh; dpr = Math.min(dprMost, sharp.of(sharp.level > 1 ? "ground" : "", w, h)); L = place.layout(w, h, size); for (const c of [ground]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    let c = ground.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); place.bake(c, { w, h, ...L }); place.dark(c, { w, h }); near.width = Math.round(w * dpr); near.height = Math.round(58 * L.S * dpr); c = near.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, -(h - 58 * L.S) * dpr); place.front(c, { w, h, ...L }); fine();
    return Promise.all(Q.map((q) => { q.fig = braced(q, q.side ? "left" : "right", (L.tall / HIGH) * L.S * dpr); return q.fig.ready.then(() => { q.heads = headsOf(q, L.tall * 0.4 * L.S * dpr); }); }));
  }
  /* The moving sheet's pixels, by how quick the machine has shown itself. */
  function fine() { const n = Math.min(dpr, sharp.level > 1 ? LEAST : sharp.of("near", w, h)), a = Math.round(w * n), b = Math.round(h * n); if (main.width !== a || main.height !== b) { main.width = a; main.height = b; } res = n; wait = 0; at = -1; fx.thin([1, 0.7, 0.45][Math.min(2, sharp.level)]); }
  /* Where a puller's front foot is, in units; its side's sign is s. */
  const sign = (q) => (q.side ? 1 : -1), footOf = (q) => sign(q) * (L.first + q.place * L.gap) - rope * L.u;
  const px = (x, y) => [w / 2 + x * L.S, L.y0 + y * L.S];
  const waterAt = (side) => (L.first - line * L.u - 12) * (side ? 1 : -1);

  const S = {
    /* Everyone digs in on the beat. */
    beat() { for (const q of Q) if (!q.wet && !q.joy) { q.leanV += 2.2 + q.grip; q.foot += 0.5; } tense = Math.min(1, tense + 0.2); },
    /* My word so far, 0 to 1: I lean on the rope as I type it. */
    grip(k, i = 0) { const q = Q[i]; if (k > q.grip) { q.leanV += 0.5; if (!reduced && k) { const [x, y] = px(footOf(q) + sign(q) * 14, 0); fx.burst("chip", x, y, 1, { force: 60 * L.S, dir: sign(q) > 0 ? -2.4 : -0.7, spread: 0.8, r: 2 * L.S, k: "#7a5f3a", g: 700 * L.S, life: 0.4 }); } } q.grip = k; },
    wrong(i = 0) { const q = Q[i]; q.leanV -= 1.1; },
    /* My own word landed: I heave at once, whatever the room says later. */
    mine(got, i = 0) { heave(Q[i], got); },
    /* The room's word on a heave: what each landed, and where the rope is. */
    heave({ got, step, rope: r, line: l }) {
      ropeTo = r; lineTo = l; tense = 1; Q.forEach((q) => { if (q.i !== 0 || (got[0] === 0 && q.landed > 1.5)) heave(q, got[q.i]); });
      [0, 1].forEach((side) => { if (!step[side]) return; stepT[side] = 0; for (const q of Q) if (q.side === side && !reduced) { const [x, y] = px(footOf(q) + sign(q) * 8, 2); fx.ring(x, y, 40 * L.S, { life: 0.5, k: colors[side], w: 3 }); } });
    },
    set({ rope: r = ropeTo, line: l = lineTo, won: n = won }) { ropeTo = r; lineTo = l; won = n; },
    /* A pull is over: the side that lost goes in. */
    over(side, n) { took = side; tookT = 0; won = n; Q.forEach((q) => { if (q.side === side) { q.joyAt = 0.5 + q.place * 0.12; } else q.wetAt = 0.08 + q.place * 0.62; /* not close together: three dark shapes through one bright place in a second is a flash */ }); },
    next() { took = -1; ropeTo = 0; rope = 0; ropeV = 0; line = lineTo = 5; for (const q of Q) Object.assign(q, { wet: 0, joy: 0, wetAt: null, joyAt: null, sat: 0, slide: 0, lean: 0.4, leanV: 0, face: "calm", slip: 0, grip: 0 }); },
    end(v) { ended = v; }, reset() { ended = ""; won = [0, 0]; S.next(); fx.clear(); },
  };
  function heave(q, got) {
    q.landed = 0; q.got = got; if (got) { q.leanV += got === 2 ? 6 : 3.6; q.face = got === 2 ? "determined" : "calm"; q.faceT = 0.9; if (!reduced) { const [x, y] = px(footOf(q) + sign(q) * 12, 0); fx.burst("puff", x, y, got * 2, { force: 50 * L.S, dir: -Math.PI / 2, spread: 2.4, r: 6 * L.S, k: place.drop === "snow" ? "#e4eef8" : "#cdb58a", g: -10, life: 0.6 }); fx.burst("chip", x, y, got * 4, { force: (110 + 60 * got) * L.S, dir: sign(q) > 0 ? -2.3 : -0.8, spread: 1, r: 3 * L.S, k: place.drop === "snow" ? ["#eef4fb", "#b4cbe2"] : ["#7a5f3a", "#5c7a34"], g: 800 * L.S, life: 0.6 }); } }
    else { q.slip = 1; q.leanV -= 5; q.face = "surprised"; q.faceT = 1.2; if (!reduced) { const [x, y] = px(footOf(q), 0); fx.burst("puff", x, y, 5, { force: 90 * L.S, dir: sign(q) > 0 ? Math.PI : 0, spread: 1, r: 7 * L.S, k: place.drop === "snow" ? "#e4eef8" : "#b9a070", g: -10, life: 0.7 }); } }
  }

  function step(dt, gap = dt) {
    if (!L) return; if (gap && sharp.pace(gap)) fine(); t += dt; tookT += dt; tense = Math.max(0.25, tense - dt * 0.35); for (const i of [0, 1]) stepT[i] += dt; fx.step(dt);
    if (reduced) { rope = ropeTo; line = lineTo; } else { ropeV += ((ropeTo - rope) * 46 - ropeV * 9) * dt; rope += ropeV * dt; line += (lineTo - line) * Math.min(1, dt * 1.6); }
    if (took >= 0) { const pull = took === 0 ? 1 : -1; ropeTo += pull * dt * (tookT < 0.8 ? 1.8 : 0); }
    for (const q of Q) {
      if (q.joyAt != null && tookT > q.joyAt) q.joy = Math.min(1, q.joy + dt * 4); if (q.wetAt != null && tookT > q.wetAt && !q.wet) { q.wet = 0.001; q.from = footOf(q); q.face = "surprised"; q.faceT = 9; }
      if (q.wet) { const was = q.wet; q.wet = Math.min(1, q.wet + dt * (reduced ? 99 : 1.9)); if (was < 0.62 && q.wet >= 0.62) { const [x, y] = px(wetX(q), 6); if (place.drop === "snow") fx.burst("puff", x, y - 10 * L.S, 9, { force: 150 * L.S, dir: -Math.PI / 2, spread: 2.6, k: "#e4eef8", r: 9 * L.S, g: 120, life: 0.8, drag: 2 }); if (place.drop === "water") { fx.ring(x, y, 70 * L.S, { life: 1 }); fx.ring(x, y, 40 * L.S, { life: 0.7 }); } if (place.drop !== "net") fx.burst("drop", x, y, 22, { force: 330 * L.S, dir: -Math.PI / 2, spread: 1.5, k: place.drop === "snow" ? ["#f2f7fd", "#c3d6ea"] : ["#eaf8f4", "#a9d6d6"], r: 3 * L.S, g: 900 * L.S, life: 0.9 }); if (S.onSplash) S.onSplash(q); } if (q.wet >= 1 && q.faceT > 2) q.faceT = 1; if (q.wet >= 1 && q.faceT <= 0) q.face = "tired"; }
      const base = q.joy ? 0 : 0.42 + q.grip * 0.26 + tense * 0.12; if (reduced) q.lean = base; else { q.leanV += ((base - q.lean) * 60 - q.leanV * 9) * dt; q.lean += q.leanV * dt; } q.lean = clamp(q.lean, -0.5, 1.25); q.slip = Math.max(0, q.slip - dt * 1.4); q.landed += dt; if (q.faceT > 0 && (q.faceT -= dt) <= 0) q.face = q.wet ? "tired" : q.joy ? "proud" : "calm"; if (q.joy) q.face = "proud";
    }
  }
  const wetX = (q) => (q.side ? 1 : -1) * (place.drop === "net" ? 9 + q.place * Math.min(20, L.gap * 0.4) : 22 + q.place * Math.min(30, L.gap * 0.6));

  function limb(pts, wd, fur, line1 = true) { const path = () => { g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) { g.lineTo(...pts[1]); g.lineTo(...pts[2]); } else g.lineTo(...pts[1]); }; g.lineCap = "round"; g.lineJoin = "round"; if (line1) { g.strokeStyle = PAPER; g.lineWidth = wd + 2.6; path(); g.stroke(); } g.strokeStyle = fur; g.lineWidth = wd; path(); g.stroke(); }
  /* How it stands now: where its front foot is, how far it leans, in degrees,
     and where its fists are, in the stage's units. */
  const leanOf = (q) => clamp(q.lean * 27 - q.slip * 15, -14, 38);
  function stand(q) {
    const k = L.tall / HIGH, d = q.fig.dir, a = (leanOf(q) * Math.PI) / 180, x = footOf(q) + d * q.slip * 12 * (L.tall / 100), dx = GRIP[0] - HIP[0], dy = GRIP[1] - HIP[1];
    return { x, a, hand: [x + d * (HIP[0] - FRONT[0] + dx * Math.cos(a) + dy * Math.sin(a)) * k, (HIP[1] - FRONT[1] - dx * Math.sin(a) + dy * Math.cos(a)) * k] };
  }
  /* One puller, facing the river. */
  function puller(q) {
    const s = sign(q), k = L.tall / 100, ph = Math.sin(t * 1.8 + q.i * 1.1) * (reduced ? 0 : 1); if (!q.fig || !q.fig.has()) return; let x = footOf(q), y = 0, spin = 0;
    if (q.wet) { const e = ease(Math.min(1, q.wet / 0.62)), to = wetX(q); x = lerp(q.from, to, e); y = -Math.sin(e * Math.PI) * 34; spin = q.fig.dir * Math.sin(e * Math.PI) * 0.9; if (q.wet >= 0.62) { sitWet(q, to, k, q.heads && q.heads.get(q.face), ph); return; } }
    const F = q.fig;
    if (q.joy && F.glad) { const up = Math.abs(Math.sin(t * 5.2 + q.place)) * 15 * (reduced ? 0.4 : 1) * (tookT < 5 || ended ? 1 : 0.4), c = F.glad, j = (L.tall / HIGH) / F.u; x -= s * -16 * k; g.fillStyle = "rgba(50,36,10,.34)"; ell(g, x, 1, 26 * k, 5); g.drawImage(c.cv, x - c.x * j, 2 - up - c.y * j, c.cv.width * j, c.cv.height * j); q.hx = x; q.hy = -92 * k - up; return; }
    const at = q.wet ? { x, a: -0.2 } : stand(q), j = L.tall / HIGH, [ox, oy] = F.flip(FRONT), [px0, py0] = F.flip(HIP), box = F.box, br = ph * 0.012;
    g.fillStyle = "rgba(50,36,10,.34)"; if (!q.wet) ell(g, at.x + s * 22 * k, 1, 34 * k, 5);
    g.save(); g.translate(at.x, y); g.rotate(spin); g.scale(j, j); g.translate(-ox, -oy);
    const lay = (p) => { if (p) g.drawImage(p.cv, box[0] - p.m / F.u, box[1] - p.m / F.u, p.cv.width / F.u, p.cv.height / F.u); };
    lay(F.get("behind")); g.save(); g.translate(px0, py0); g.rotate(-F.dir * (at.a + br)); g.translate(-px0, -py0); lay(F.get(q.face === "tired" || q.face === "proud" ? "calm" : q.face)); g.restore(); lay(F.get("before")); g.restore();
    const hd = 200; q.hx = at.x + F.dir * ((HIP[0] - FRONT[0] + 90 * Math.cos(at.a) - hd * Math.sin(at.a)) * j); q.hy = y + (HIP[1] - FRONT[1] - 90 * Math.sin(at.a) - hd * Math.cos(at.a)) * j - 26 * k;
  }
  /* In the river, up to the chest, and not pleased. */
  function sitWet(q, x, k, head, ph) { const s = sign(q), net = place.drop === "net", snow = place.drop === "snow", b = net && !reduced ? Math.exp(-(q.sat = (q.sat || 0) + 0.016) * 1.6) * Math.sin(q.sat * 9) * 16 : 0, d = net ? 12 : snow ? 5 : 9 + ph * 1.4; g.save(); g.translate(x, (net ? 32 - Math.abs(x) * 0.16 + b : snow ? 1 : 8) + (q.place % 2) * 9); if (!net) { g.beginPath(); g.rect(-60, -90, 120, 92); g.clip(); } g.scale(-s * k, k); g.fillStyle = q.fur; g.beginPath(); g.ellipse(0, d + 2, 19, 22, 0, 0, TAU); g.fill(); if (head) { const hs = 40 / (head.w * (180 / 250)); g.save(); g.translate(2, d - 28); g.rotate(ph * 0.05); g.scale(hs, hs); g.drawImage(head.cv, -head.cx, -head.cy); g.restore(); } limb([[-12, d - 8], [-22, d + 2], [-15, d + 12]], 10, q.fur); limb([[12, d - 8], [23, d + 1], [17, d + 12]], 10, q.fur); g.restore(); q.hx = x; q.hy = -30 * k; if (net) return; if (snow) { g.fillStyle = "#dfe9f5"; g.beginPath(); g.ellipse(x, 4 + (q.place % 2) * 9, 27 * k, 8 * k, 0, 0, TAU); g.fill(); return; } g.strokeStyle = "rgba(240,250,246,.8)"; g.lineWidth = 1.6; const e = (t * 0.5 + q.i * 0.3) % 1; for (const z of [e, (e + 0.5) % 1]) { g.globalAlpha = 1 - z; g.beginPath(); g.ellipse(x, 10 + (q.place % 2) * 9, (18 + z * 24) * k, (4 + z * 5) * k, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }

  function theRope() {
    const y = -40 * L.tall / 100, end = L.first + (size - 1) * L.gap + 34, x0 = -end - rope * L.u, x1 = end - rope * L.u, slack = took >= 0 ? Math.min(1, tookT * 2) : 0, sag = lerp(7 - tense * 6, 26, slack), wob = reduced ? 0 : Math.sin(t * 9) * tense * 0.4 * (1 - slack), f = L.first - 32;
    const held = [0, 1].map((side) => Q.filter((q) => q.side === side && !q.wet && !(q.joy && q.fig.glad) && q.fig && q.fig.has()).sort((a, b) => b.place - a.place).map((q) => stand(q).hand)), ends = [0, 1].map((i) => held[i][held[i].length - 1] || [(i ? f : -f) - rope * L.u, y]), mid = (ends[0][1] + ends[1][1]) / 2;
    const path = (dy = 0) => { g.beginPath(); g.moveTo(x0, y + dy + 1); for (const [x, yy] of held[0]) g.lineTo(x, yy + dy); g.lineTo(ends[0][0], ends[0][1] + dy); g.quadraticCurveTo(-rope * L.u, mid + sag * 2 + wob + dy, ends[1][0], ends[1][1] + dy); for (const [x, yy] of [...held[1]].reverse()) g.lineTo(x, yy + dy); g.lineTo(x1, y + dy + 1); };
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "rgba(40,24,8,.5)"; g.lineWidth = 7; path(1.6); g.stroke(); g.strokeStyle = "#8a6236"; g.lineWidth = 6; path(); g.stroke(); g.strokeStyle = "#d9b377"; g.lineWidth = 4; path(-0.7); g.stroke(); g.strokeStyle = "#7a5228"; g.lineWidth = 4.6; g.setLineDash([1.6, 5.4]); g.lineDashOffset = rope * L.u; g.lineCap = "butt"; path(-0.4); g.stroke(); g.setLineDash([]);
    /* its tail, on the grass, and a band of each side's color */
    for (const [x, s] of [[x0, -1], [x1, 1]]) { g.lineCap = "round"; for (const [wd, k] of [[6, "#8a6236"], [3.6, "#d9b377"]]) { g.strokeStyle = k; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y + 1); g.bezierCurveTo(x + s * 20, y + 4, x + s * 12, -2, x + s * 34, 1); g.stroke(); } }
    for (const s of [-1, 1]) { const [hx, hy] = ends[s < 0 ? 0 : 1], q = 0.22, xx = lerp(hx, -rope * L.u, q), yy = (1 - q) * hy + q * mid + sag * q * 1.4; g.strokeStyle = colors[s < 0 ? 0 : 1]; g.lineWidth = 7.4; g.lineCap = "butt"; g.beginPath(); g.moveTo(xx - 6, yy); g.lineTo(xx + 6, yy); g.stroke(); }
    if (stepT[0] < 0.5 || stepT[1] < 0.5) for (const i of [0, 1]) if (stepT[i] < 0.5 && !reduced) { const s = i ? 1 : -1, q = stepT[i] / 0.5, x = lerp(s * end, s * 10, q) - rope * L.u; g.strokeStyle = "#fff6d8"; g.globalAlpha = 1 - q; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 40 * (1 - q) + s * 6, y); g.stroke(); g.globalAlpha = 1; }
    /* the flag in the middle, larger where the stage is small, edged in paper */
    g.save(); g.translate(-rope * L.u, mid + sag + wob); { const z = clamp(1.05 / L.S, 1.15, 1.7); g.scale(z, z); }
    const fx0 = 0, fy = 0, wv = reduced ? 0 : Math.sin(t * 5) * 3 - ropeV * 1.6; g.fillStyle = "#7d1712"; ell(g, fx0, fy, 5, 5.4); g.fillStyle = "#d8322a"; g.beginPath(); g.moveTo(fx0 - 10, fy); g.lineTo(fx0 + 10, fy); g.quadraticCurveTo(fx0 + 8 + wv, fy + 14, fx0 + wv * 1.4, fy + 34); g.quadraticCurveTo(fx0 - 8 + wv, fy + 14, fx0 - 10, fy); g.strokeStyle = PAPER; g.lineWidth = 3; g.lineJoin = "round"; g.stroke(); g.fill(); g.fillStyle = "#ff7a66"; g.beginPath(); g.moveTo(fx0 - 9, fy + 1); g.lineTo(fx0 - 3, fy + 1); g.quadraticCurveTo(fx0 - 3 + wv, fy + 13, fx0 + wv * 1.4 - 1, fy + 28); g.quadraticCurveTo(fx0 - 8 + wv, fy + 13, fx0 - 9, fy + 1); g.fill(); g.restore(); S.flag = px(-rope * L.u, mid);
  }
  /* A pole for each side with a pennant for each pull it has won. */
  function poles() { for (const i of [0, 1]) { const s = i ? 1 : -1, x = s * (L.half - 20), top = -168; g.fillStyle = "#6b4a32"; g.fillRect(x - 2.4, top, 4.8, -top + 4); g.fillStyle = "#a87c50"; g.fillRect(x - 2.4, top, 1.6, -top + 4); g.fillStyle = "#e2b94e"; ell(g, x, top - 3, 4.6); for (let n = 0; n < 2; n++) { const on = won[i] > n, y = top + 6 + n * 34; if (!on) { g.strokeStyle = "rgba(90,66,40,.55)"; g.lineWidth = 1.6; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * 40, y + 13); g.lineTo(x, y + 26); g.stroke(); g.setLineDash([]); continue; } g.fillStyle = colors[i]; g.beginPath(); g.moveTo(x, y); for (let j = 0; j <= 6; j++) g.lineTo(x - s * j * 7, y + j * 2.1 + (reduced ? 0 : Math.sin(t * 4 + j * 0.9 + i) * j * 0.45)); for (let j = 6; j >= 0; j--) g.lineTo(x - s * j * 7, y + 26 - j * 2.1 + (reduced ? 0 : Math.sin(t * 4 + j * 0.9 + i) * j * 0.45)); g.fill(); g.fillStyle = "rgba(255,255,255,.26)"; g.fillRect(x - (s > 0 ? 7 : 0), y + 1, 7, 24); } } }

  function draw() {
    if (!L) return; if (wait > 0 && !window.__ttFullShow) { wait--; return; } at = (at + 1) % (Math.min(2, sharp.level) + 1); if (at) return; g.setTransform(res, 0, 0, res, 0, 0); g.clearRect(0, 0, w, h); const e = { t, w, h, ...L, reduced, lite: sharp.level > 1 }; g.save(); g.translate(w / 2, L.y0); g.scale(L.S, L.S);
    place.behind(g, e); place.river(g, { ...e, l: waterAt(0), r: waterAt(1) }); poles();
    place.watcher(g, { t, look: clamp(-rope / 3 * 1, -1, 1), glad: took === 0 && tookT > 0.6, reduced });
    for (const q of Q) if (q.wet >= 0.62) puller(q);
    theRope(); g.restore(); fx.drawRings(g); g.save(); g.translate(w / 2, L.y0); g.scale(L.S, L.S); for (const q of [...Q].reverse()) if (q.wet < 0.62) puller(q);
    /* what each landed: 2, 1, or nothing */
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round"; const tall = Math.min(clamp(15 / L.S, 13, 24), L.gap * 0.46);
    for (const q of Q) { if (q.got == null || q.landed > 1.6 || q.wet || q.joy || q.hx == null) continue; const e = Math.min(1, q.landed / 0.16); g.globalAlpha = clamp((1.6 - q.landed) / 0.4); g.font = `700 ${tall * (reduced ? 1 : 0.7 + 0.3 * e)}px system-ui, sans-serif`; g.strokeStyle = "#14110f"; g.lineWidth = tall * 0.2; const text = q.got ? `+${q.got}` : "0", y = q.hy - 2 - (reduced ? 0 : e * 4); g.strokeText(text, q.hx, y); g.fillStyle = q.got === 2 ? "#ffd66b" : q.got ? PAPER : "#ff9b86"; g.fillText(text, q.hx, y); } g.globalAlpha = 1;
    /* which one is you */
    const me = Q[0]; if (me.hx != null) { const y = me.hy - (me.got != null && me.landed < 1.6 && !me.joy && !me.wet ? tall + 8 : 6) - (reduced ? 0 : Math.abs(Math.sin(t * 2.4)) * 4); g.fillStyle = PAPER; g.strokeStyle = "#14110f"; g.lineWidth = 2; g.lineJoin = "round"; poly(g, [[me.hx - 9, y - 11], [me.hx + 9, y - 11], [me.hx, y]]); g.fill(); g.stroke(); }
    place.over(g, { ...e, l: waterAt(0), r: waterAt(1) }); g.restore(); { const nh = 58 * L.S, cw = Math.min(w / 2, 116 * L.S), k = near.width / w; for (const x of [0, w - cw]) g.drawImage(near, x * k, 0, cw * k, near.height, x, h - nh, cw, nh); } fx.draw(g);
  }
  return Object.defineProperties(S, Object.getOwnPropertyDescriptors({ resize, step, draw, pullers: Q, get layout() { return L; }, get tense() { return tense; }, get rope() { return rope; }, set reduced(v) { reduced = v; }, picture(c, cw, ch) { c.drawImage(ground, 0, 0, cw, ch); c.drawImage(main, 0, 0, cw, ch); }, keyed() { wait = 1; }, /* How far the rope's middle stands from the water's, in px of the stage: less than nothing is to the left. */ get off() { return L ? -rope * L.u : 0; }, get tier() { return sharp.level; }, destroy() { for (const c of [ground, main]) c.remove(); } }));
}
