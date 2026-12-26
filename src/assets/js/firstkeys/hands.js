/* The two hands of First keys (plans/young-children.md, release Y3), drawn
   from above as they rest on the keys: a child's round hand in one
   outline, with short webs between the fingers, a thumb that lies inward
   on the long key, and a wrist that runs off the picture. Our own drawing,
   in the page's ink and paper, with a soft second tone so that it sits on
   the keys in day and dark.

   A finger that should press is brass. Nothing here says that a finger
   was wrong: the page cannot know, and it never says so.

   over(keys, finger) lays both hands over a drawn keyboard: `keys` gives
   the middle of each of the eight keys the fingers rest on, the size of a
   key, and where the long key lies. hand("L" | "R", finger) gives one
   hand by itself, 240 wide and 214 high, its four fingertips in a row
   near the top at x 47, 87, 127, and 165 of the right hand (mirrored for
   the left). `finger` is "index", "middle", "ring", "pinky", "thumb", or
   nothing; over() takes it with its side, as "L_index", or one for each
   hand, as "L_index,R_middle", or "B_thumb" for both thumbs. */

export const FINGERTIPS = { index: 47, middle: 87, ring: 127, pinky: 165 };
const INK = "var(--fg-0)", PAPER = "var(--bg-0)", BRASS = "var(--key, #E2A52B)";
/* How wide each finger is, in keys, and how far its knuckle stands above or below the others: the middle finger's is highest, the little finger's lowest. */
const WIDE = { index: .7, middle: .72, ring: .68, pinky: .58, thumb: .78 };
const RISE = { index: -.03, middle: -.1, ring: -.03, pinky: .12 };
let made = 0;
const n = (x) => Math.round(x * 10) / 10;

/* One hand. `tips` is where each fingertip rests, `thumb` where the thumb's does, u the size of a key, s which way the little finger lies (1 to the right, -1 to the left), and `foot` the edge the wrist runs off.

   The hand is one closed line, worked out as a right hand and turned over for a left: up the outside of the thumb, round its tip, down to a round web, up and round each finger with a small round web between each pair, down the outside of the little finger, and round the heel to the wrist. No corner is left in it. */
function draw(tips, thumb, u, s, lit, foot, reach = null) {
  /* Turn a left hand over, so that the thumb is always toward smaller x here; X turns a point back. */
  const X = (x) => n(s * x), flip = ([x, y]) => [s * x, y];
  const T = Object.fromEntries(Object.entries(tips).map(([k, v]) => [k, flip(v)])), tt = flip(thumb);
  const cx = (T.index[0] + T.pinky[0]) / 2 - u * .1, top = T.index[1];
  const root = (f) => [cx + (T[f][0] - cx) * .72, top + u * (1.38 + RISE[f])];
  const mk = (f, a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; return { f, a, b, len, d, q: [-d[1], d[0]], r: u * WIDE[f] / 2, w: u * WIDE[f] }; };
  /* A pointing finger that reaches to the key beside its own: its tip goes there and its root leans a little after it, while the rest of the hand stays where it lies. */
  const to = reach && flip(reach), lean = to ? (to[0] - T.index[0]) * .55 : 0;
  const tuck = to && to[0] < T.index[0] ? [tt[0] + u * .1, tt[1] + u * .55] : tt;
  const parts = [mk("thumb", tuck, [cx - u * 1.02, top + u * 2.95]), ...["index", "middle", "ring", "pinky"].map((f) => (f === "index" && to ? mk(f, [to[0], T.index[1]], [root(f)[0] + lean, root(f)[1]]) : mk(f, T[f], root(f))))];
  /* A point on a finger's side: side 1 is toward the thumb, -1 toward the little finger; t runs from the tip's middle (0) to the root (1). */
  const at = (p, side, t) => [p.a[0] + p.d[0] * p.len * t + p.q[0] * p.r * side, p.a[1] + p.d[1] * p.len * t + p.q[1] * p.r * side];
  const P = ([x, y]) => `${X(x)} ${n(y)}`;
  const K = .5523;
  /* Round a fingertip, from its thumb side to its other side. */
  const tip = (p) => { const a = at(p, 1, 0), e = at(p, -1, 0), m = [p.a[0] - p.d[0] * p.r, p.a[1] - p.d[1] * p.r], k = p.r * K;
    return `C${P([a[0] - p.d[0] * k, a[1] - p.d[1] * k])} ${P([m[0] + p.q[0] * k, m[1] + p.q[1] * k])} ${P(m)}C${P([m[0] - p.q[0] * k, m[1] - p.q[1] * k])} ${P([e[0] - p.d[0] * k, e[1] - p.d[1] * k])} ${P(e)}`; };
  const WEB = .84, [th, ...four] = parts;
  let d = `M${P([cx - u * .64, foot + u])}`;
  /* From the wrist up the heel to the outside of the thumb, arriving along the thumb. */
  const t0 = at(th, 1, .9);
  d += `C${P([cx - u * .66, top + u * 4])} ${P([t0[0] + th.d[0] * u * .75, t0[1] + th.d[1] * u * .75])} ${P(t0)}L${P(at(th, 1, 0))}${tip(th)}`;
  /* The web between thumb and pointing finger is the widest: a round corner. */
  const t1 = at(th, -1, .58), i0 = at(four[0], 1, .97);
  d += `L${P(t1)}C${P([t1[0] + th.d[0] * u * .32, t1[1] + th.d[1] * u * .32])} ${P([i0[0] + four[0].d[0] * u * .42, i0[1] + four[0].d[1] * u * .42])} ${P(i0)}`;
  four.forEach((p, i) => {
    d += `L${P(at(p, 1, 0))}${tip(p)}`;
    const next = four[i + 1];
    if (next) {
      /* A short round web: each side runs on a little past where it stops, and the line turns between them. */
      const a = at(p, -1, WEB), b = at(next, 1, WEB), deep = u * .2;
      d += `L${P(a)}C${P([a[0] + p.d[0] * deep, a[1] + p.d[1] * deep])} ${P([b[0] + next.d[0] * deep, b[1] + next.d[1] * deep])} ${P(b)}`;
    }
  });
  /* Down the outside of the little finger and round the heel to the wrist. */
  const pk = four[3], p0 = at(pk, -1, .9);
  d += `L${P(p0)}C${P([p0[0] + pk.d[0] * u * .5, p0[1] + pk.d[1] * u * .5])} ${P([cx + u * 1.52, top + u * 2.05])} ${P([cx + u * 1.42, top + u * 2.6])}C${P([cx + u * 1.3, top + u * 3.32])} ${P([cx + u * .68, top + u * 3.45])} ${P([cx + u * .64, foot + u])}Z`;
  const edge = Math.max(2.5, u * .075);
  /* The finger that should press, in brass: its own shape, closed by an arc at the knuckle. */
  const now = parts.find((p) => p.f === lit);
  let brass = "";
  if (now) { const t = now.f === "thumb" ? .56 : .82, a = at(now, 1, t), b = at(now, -1, t), deep = now.r * .35;
    brass = `<path class="fkh-f fkh-now" data-f="${now.f}" fill="${BRASS}" d="M${P(a)}L${P(at(now, 1, 0))}${tip(now)}L${P(b)}C${P([b[0] + now.d[0] * deep, b[1] + now.d[1] * deep])} ${P([a[0] + now.d[0] * deep, a[1] + now.d[1] * deep])} ${P(a)}Z"/>`; }
  /* The second tone: the hand's own shape, less the same shape moved up and to the left, leaves a soft shade down one side of each finger and round the heel, the same side on both hands, as under one light. */
  const id = `fkh-m${++made}`, x0 = n(Math.min(X(cx - u * 4), X(cx + u * 4))), box = `x="${x0}" y="${n(top - u)}" width="${n(u * 8)}" height="${n(foot - top + u * 2)}"`;
  const tone = `<mask id="${id}" maskUnits="userSpaceOnUse" ${box}><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${n(-u * .13)} ${n(-u * .1)})"/></mask><rect ${box} fill="${INK}" fill-opacity=".16" mask="url(#${id})"/>`;
  /* A nail on each tip, and two creases where a finger bends. */
  const marks = parts.map((p) => {
    const crease = (t, h) => { const a = at(p, h, t), b = at(p, -h, t), m = [p.a[0] + p.d[0] * (p.len * t + p.w * .09), p.a[1] + p.d[1] * (p.len * t + p.w * .09)]; return `M${P(a)}Q${P(m)} ${P(b)}`; };
    const c = [p.a[0] - p.d[0] * p.w * .06, p.a[1] - p.d[1] * p.w * .06];
    const nail = `<ellipse cx="${X(c[0])}" cy="${n(c[1])}" rx="${n(p.w * .27)}" ry="${n(p.w * .29)}" transform="rotate(${n(s * Math.atan2(p.d[0], -p.d[1]) * 180 / Math.PI)} ${X(c[0])} ${n(c[1])})" fill="${PAPER}" fill-opacity=".5" stroke="${INK}" stroke-opacity=".4" stroke-width="${n(edge * .55)}"/>`;
    return nail + `<path d="${crease(p.f === "thumb" ? .5 : .46, .6)}${p.f === "thumb" ? "" : crease(.8, .64)}" fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="${n(edge * .7)}" stroke-linecap="round"/>`;
  }).join("");
  return `<g class="fkh-hand"><path d="${d}" fill="${INK}" opacity=".2" transform="translate(${n(u * .07)} ${n(u * .11)})"/><path d="${d}" fill="${PAPER}"/>${brass}${tone}${marks}<path class="fkh-line" d="${d}" fill="none" stroke="${INK}" stroke-width="${n(edge)}" stroke-linejoin="round"/></g>`;
}

/* Both hands over a drawn keyboard. keys: { u, L: { pinky, ring, middle, index }, R: { ... }, long: [x, y, width, height], width, height, pad }, each finger [x, y] at the middle of its key. `reach` ({ L: [x, y] } or R) is a key beside its own that a pointing finger reaches to; `lit` paints the long key brass, when a thumb should press it; `blank` is a list of keys [x, y, width, height] to draw plain where the keyboard stops short of a finger, `only` ("L" or "R") draws one hand where two would cross, and `pad` is how far the picture reaches past the keys on each side. The long key is drawn here, since the lessons' keyboard has none. */
export function over(keys, finger = "") {
  const lit = Object.fromEntries(String(finger).split(",").map((x) => x.split("_"))), both = lit.B || "", u = keys.u, drop = u * .36, pad = keys.pad || 0;
  const tips = (h) => Object.fromEntries(Object.entries(keys[h]).map(([k, [x, y]]) => [k, [x, y + drop]]));
  const [lx, ly, lw, lh] = keys.long, mid = ly + lh * .5;
  const hand = (h, s) => draw(tips(h), [keys[h].index[0] - s * u * .95, mid], u, s, lit[h] || both, keys.height, keys.reach && keys.reach[h]);
  return `<svg class="fkh fkh--over" viewBox="${n(-pad)} 0 ${n(keys.width + 2 * pad)} ${n(keys.height)}" aria-hidden="true">${(keys.blank || []).map(([x, y, w, h]) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(u * .2)}" fill="var(--bg-2)"/>`).join("")}<rect class="fkh-long${keys.lit ? " is-lit" : ""}" x="${n(lx)}" y="${n(ly)}" width="${n(lw)}" height="${n(lh)}" rx="${n(u * .2)}" fill="${keys.lit ? BRASS : "var(--bg-2)"}"/>${keys.only === "R" ? "" : hand("L", -1)}${keys.only === "L" ? "" : hand("R", 1)}</svg>`;
}

export function hand(side = "R", finger = "") {
  const s = side === "L" ? -1 : 1, x = (v) => (s > 0 ? v : 160 - v), u = 40, top = 24;
  const tips = Object.fromEntries(Object.entries(FINGERTIPS).map(([k, v]) => [k, [x(v), top]]));
  return `<svg class="fkh fkh--${side}" viewBox="-40 0 240 214" aria-hidden="true">${draw(tips, [x(47 - 38), top + u * 2.1], u, s, finger, 214)}</svg>`;
}
