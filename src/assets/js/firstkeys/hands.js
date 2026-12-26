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
   hand, as "L_index,R_middle". */

export const FINGERTIPS = { index: 47, middle: 87, ring: 127, pinky: 165 };
const INK = "var(--fg-0)", PAPER = "var(--bg-0)", BRASS = "var(--key, #E2A52B)";
/* How wide each finger is, in keys, and how far its knuckle stands above or below the others: the middle finger's is highest, the little finger's lowest. */
const WIDE = { index: .7, middle: .72, ring: .68, pinky: .58, thumb: .78 };
const RISE = { index: -.03, middle: -.1, ring: -.03, pinky: .12 };
let made = 0;
const n = (x) => Math.round(x * 10) / 10;

/* One hand. `tips` is where each fingertip rests, `thumb` where the thumb's does, u the size of a key, s which way the little finger lies (1 to the right, -1 to the left), and `foot` the edge the wrist runs off. */
function draw(tips, thumb, u, s, lit, foot) {
  const cx = (tips.index[0] + tips.pinky[0]) / 2 - s * u * .1, top = tips.index[1];
  const palm = [cx, top + u * 2.3], rx = u * 1.5, ry = u * 1.08;
  const root = (f) => [cx + (tips[f][0] - cx) * .72, top + u * (1.38 + RISE[f])];
  const parts = ["pinky", "ring", "middle", "index"].map((f) => ({ f, a: tips[f], b: root(f), w: u * WIDE[f] }));
  parts.push({ f: "thumb", a: thumb, b: [cx - s * u * 1.02, top + u * 2.95], w: u * WIDE.thumb });
  const edge = Math.max(2.5, u * .075);
  const line = (p, w, paint, more = "") => `<path d="M${n(p.a[0])} ${n(p.a[1])}L${n(p.b[0])} ${n(p.b[1])}" fill="none" stroke="${paint}" stroke-width="${n(w)}" stroke-linecap="round"${more}/>`;
  const palmD = `M${n(palm[0] - rx)} ${n(palm[1])}a${n(rx)} ${n(ry)} 0 0 1 ${n(2 * rx)} 0C${n(palm[0] + rx)} ${n(palm[1] + ry * .9)} ${n(palm[0] + u * .84)} ${n(palm[1] + ry * 1.25)} ${n(palm[0] + u * .8)} ${n(foot + u)}H${n(palm[0] - u * .8)}C${n(palm[0] - u * .84)} ${n(palm[1] + ry * 1.25)} ${n(palm[0] - rx)} ${n(palm[1] + ry * .9)} ${n(palm[0] - rx)} ${n(palm[1])}Z`;
  /* The whole hand once in ink, a little larger: what shows around the paper is one outline, and the webs between the fingers fill by themselves. */
  const whole = (paint) => parts.map((p) => line(p, p.w + 2 * edge, paint)).join("") + `<path d="${palmD}" fill="${paint}" stroke="${paint}" stroke-width="${n(2 * edge)}" stroke-linejoin="round"/>`;
  const skin = parts.map((p) => line(p, p.w, p.f === lit ? BRASS : PAPER, ` class="fkh-f${p.f === lit ? " fkh-now" : ""}" data-f="${p.f}"`)).join("");
  /* The second tone: the hand's own shape, less the same shape moved up and to the left, leaves a soft shade down one side of each finger and round the heel, the same side on both hands, as under one light. */
  const id = `fkh-m${++made}`, shape = (paint) => parts.map((p) => line(p, p.w, paint)).join("") + `<path d="${palmD}" fill="${paint}"/>`;
  const tone = `<mask id="${id}" maskUnits="userSpaceOnUse" x="${n(cx - u * 4)}" y="${n(top - u)}" width="${n(u * 8)}" height="${n(foot - top + u * 2)}">${shape("#fff")}<g transform="translate(${n(-u * .13)} ${n(-u * .1)})">${shape("#000")}</g></mask><rect x="${n(cx - u * 4)}" y="${n(top - u)}" width="${n(u * 8)}" height="${n(foot - top + u * 2)}" fill="${INK}" fill-opacity=".16" mask="url(#${id})"/>`;
  /* A nail on each tip, and two creases where a finger bends. */
  const marks = parts.map((p) => {
    const len = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]), ux = (p.b[0] - p.a[0]) / len, uy = (p.b[1] - p.a[1]) / len, px = -uy, py = ux;
    const at = (t, h) => `M${n(p.a[0] + ux * t + px * h)} ${n(p.a[1] + uy * t + py * h)}Q${n(p.a[0] + ux * (t + p.w * .09))} ${n(p.a[1] + uy * (t + p.w * .09))} ${n(p.a[0] + ux * t - px * h)} ${n(p.a[1] + uy * t - py * h)}`;
    const nail = `<ellipse cx="${n(p.a[0] - ux * p.w * .06)}" cy="${n(p.a[1] - uy * p.w * .06)}" rx="${n(p.w * .27)}" ry="${n(p.w * .29)}" transform="rotate(${n(Math.atan2(ux, -uy) * 180 / Math.PI)} ${n(p.a[0])} ${n(p.a[1])})" fill="${PAPER}" fill-opacity=".5" stroke="${INK}" stroke-opacity=".4" stroke-width="${n(edge * .55)}"/>`;
    return nail + `<path d="${at(len * (p.f === "thumb" ? .5 : .46), p.w * .3)}${p.f === "thumb" ? "" : at(len * .8, p.w * .32)}" fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="${n(edge * .7)}" stroke-linecap="round"/>`;
  }).join("");
  return `<g class="fkh-hand"><g opacity=".2" transform="translate(${n(u * .07)} ${n(u * .11)})">${whole(INK)}</g>${whole(INK)}${skin}<path d="${palmD}" fill="${PAPER}"/>${tone}${marks}</g>`;
}

/* Both hands over a drawn keyboard. keys: { u, L: { pinky, ring, middle, index }, R: { ... }, long: [x, y, width, height], width, height, pad }, each finger [x, y] at the middle of its key. `only` ("L" or "R") draws one hand where two would cross, and `pad` is how far the picture reaches past the keys on each side. The long key is drawn here, since the lessons' keyboard has none. */
export function over(keys, finger = "") {
  const lit = Object.fromEntries(String(finger).split(",").map((x) => x.split("_"))), u = keys.u, drop = u * .23, pad = keys.pad || 0;
  const tips = (h) => Object.fromEntries(Object.entries(keys[h]).map(([k, [x, y]]) => [k, [x, y + drop]]));
  const [lx, ly, lw, lh] = keys.long, mid = ly + lh * .5;
  const hand = (h, s) => draw(tips(h), [keys[h].index[0] - s * u * .95, mid], u, s, lit[h] || "", keys.height);
  return `<svg class="fkh fkh--over" viewBox="${n(-pad)} 0 ${n(keys.width + 2 * pad)} ${n(keys.height)}" aria-hidden="true"><rect class="fkh-long" x="${n(lx)}" y="${n(ly)}" width="${n(lw)}" height="${n(lh)}" rx="${n(u * .2)}" fill="var(--bg-2)"/>${keys.only === "R" ? "" : hand("L", -1)}${keys.only === "L" ? "" : hand("R", 1)}</svg>`;
}

export function hand(side = "R", finger = "") {
  const s = side === "L" ? -1 : 1, x = (v) => (s > 0 ? v : 160 - v), u = 40, top = 24;
  const tips = Object.fromEntries(Object.entries(FINGERTIPS).map(([k, v]) => [k, [x(v), top]]));
  return `<svg class="fkh fkh--${side}" viewBox="-40 0 240 214" aria-hidden="true">${draw(tips, [x(47 - 38), top + u * 2.1], u, s, finger, 214)}</svg>`;
}
