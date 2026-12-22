// Eyes made for each head, in the mark's manner: an almond with a dark
// iris and a paper glint, lids that cut it for each expression, and a
// closed eye drawn as one bold stroke. On an ink ground (the orangutan's
// hollow, the mandrill's) the almond is paper; on the chimpanzee's pale
// mask it is paper inside an ink rim whose heavy top is the upper lid.
const f = (n) => +(+n).toFixed(2);

/* What each of the ten faces does to the eye. lid: how far down the
   lid comes, 0 at the top of the almond and 1 at the bottom, at the
   back corner (l) and the front corner (r), added to the head's own
   resting lid. */
const STATE = {
  original: { kind: "open", l: 0, r: 0 },
  grin: { kind: "open", l: 0.05, r: 0.05 },
  determined: { kind: "open", l: 0.12, r: 0.52 },
  skeptical: { kind: "open", l: 0.46, r: 0.4, flat: true },
  sleepy: { kind: "open", l: 0.64, r: 0.64, noGlint: true },
  tired: { kind: "open", l: 0.6, r: 0.46, noGlint: true },
  surprised: { kind: "round" },
  wink: { kind: "wink" },
  calm: { kind: "calm" },
  proud: { kind: "proud" },
};
export const EYE_STATES = Object.keys(STATE);

const almond = (cx, cy, w, ht, hb) => {
  const xl = cx - w / 2, xr = cx + w / 2, kt = ht / 0.75, kb = hb / 0.75;
  return `M${f(xl)},${f(cy)} C${f(xl + w * 0.22)},${f(cy - kt)} ${f(xr - w * 0.22)},${f(cy - kt)} ${f(xr)},${f(cy)} `
    + `C${f(xr - w * 0.22)},${f(cy + kb)} ${f(xl + w * 0.22)},${f(cy + kb)} ${f(xl)},${f(cy)} Z`;
};
const ellipse = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} a${f(rx)},${f(ry)} 0 1 0 ${f(2 * rx)},0 a${f(rx)},${f(ry)} 0 1 0 ${f(-2 * rx)},0 Z`;
const circle = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;

/* spec: cx, cy, w, ht, hb (the almond), r (iris), ground "ink" or
   "paper", tilt (degrees), lid (resting lid), stroke (closed eye width),
   crease (an upper-lid fold above the eye, paper ground only).
   F: { ink, paper } fills. Returns SVG for one eye. */
export function eyeSvg(spec, face, seed, F) {
  const st = STATE[face] || STATE.original;
  const { cx, cy, w, ht, hb, r, ground } = spec;
  const fg = ground === "ink" ? F.paper : F.ink; // the eye's own lines
  const sw = spec.stroke || 3.2;
  const line = (d, width = sw) => `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = "";
  const xl = cx - w / 2, xr = cx + w / 2;
  if (st.kind === "wink") {
    // squeezed shut: a chevron pointing back, as in the mark's wink
    s += line(`M${f(xr + 0.5)},${f(cy - ht - 0.6)} L${f(xl + 1)},${f(cy)} L${f(xr + 0.5)},${f(cy + hb + 0.6)}`);
    if (ground === "paper") s += line(`M${f(xl + 3)},${f(cy - ht - 4.4)} C${f(cx)},${f(cy - ht - 6.4)} ${f(xr - 1)},${f(cy - ht - 5.8)} ${f(xr + 2)},${f(cy - ht - 3.4)}`, 1.8);
  } else if (st.kind === "calm" || st.kind === "proud") {
    // closed at rest (bowing down) or closed in a happy curve (bowing up)
    const k = st.kind === "calm" ? hb * 1.5 : -ht * 1.3;
    const y0 = st.kind === "calm" ? cy - 0.5 : cy + 2.4;
    s += line(`M${f(xl)},${f(y0)} C${f(xl + w * 0.3)},${f(y0 + k)} ${f(xr - w * 0.3)},${f(y0 + k)} ${f(xr)},${f(y0 - 0.6)}`);
    if (ground === "paper") s += line(`M${f(xl + 2)},${f(cy - ht - 3.6)} C${f(cx)},${f(cy - ht - 5.6)} ${f(xr - 1)},${f(cy - ht - 5)} ${f(xr + 1.5)},${f(cy - ht - 2.6)}`, 1.8);
  } else {
    const round = st.kind === "round";
    const R = (ht + hb) * 0.78;
    const RX = Math.min(R, w * 0.56); // a far eye stays narrow, turned away
    const shape = round ? ellipse(cx, cy - 0.4, RX, R) : almond(cx, cy, w, ht, hb);
    const top = round ? cy - 0.4 - R : cy - ht, span = round ? 2 * R : ht + hb;
    const lidL = round ? 0 : (spec.lid || 0) + st.l, lidR = round ? 0 : (spec.lid || 0) + st.r;
    const yl = top + lidL * span, yr = top + lidR * span;
    const id = `eye-${seed}`;
    const clip = `<clipPath id="${id}"><path d="M${f(xl - 8)},${f(yl - (yr - yl) * 0.3)} L${f(xr + 8)},${f(yr + (yr - yl) * 0.3)} L${f(xr + 8)},${f(cy + 20)} L${f(xl - 8)},${f(cy + 20)} Z"/></clipPath>`;
    if (ground === "paper") {
      // the ink rim, heavy at the top: the upper lid
      const k = spec.rim ?? 1;
      const rim = round ? ellipse(cx, cy - 0.9, RX + 2.2 * k, R + 2.2 * k) : almond(cx - 0.2, cy - 0.2, w + 4.4 * k, ht + 3.4 * k, hb + 1.5 * k);
      s += `<path d="${rim}" fill="${F.ink}"/>`;
      if (spec.crease) s += line(`M${f(xl + 1)},${f(top - 4.8)} C${f(cx - 2)},${f(top - 7.4)} ${f(xr - 2)},${f(top - 7)} ${f(xr + 2.4)},${f(top - 3.8)}`, 1.8);
    }
    const ir = round ? Math.min(r * 0.82, RX * 0.6) : r;
    const ix = round ? cx + 0.4 : cx + w * 0.2, iy = round ? cy - 0.4 : cy + (hb - ht) * 0.25 + 0.2;
    s += `<g clip-path="url(#${id})"><path d="${shape}" fill="${F.paper}"/><path d="${circle(ix, iy, ir)}" fill="${F.ink}"/></g>`;
    if (!st.noGlint && Math.max(lidL, lidR) < 0.5) s += `<path d="${circle(ix + ir * 0.34, iy - ir * 0.36, ir * 0.36)}" fill="${F.paper}"/>`;
    // on an ink ground a lowered lid needs its edge drawn, or the eye
    // reads as a broken sliver: a paper line along the lid
    if (ground === "ink" && !round && Math.max(st.l, st.r) > 0.3) {
      const lid = `${id}-lid`;
      s += `<clipPath id="${lid}"><path d="${almond(cx, cy, w + 4, ht + 2, hb + 2)}"/></clipPath>`
        + `<g clip-path="url(#${lid})"><path d="M${f(xl - 4)},${f(yl - (yr - yl) * 0.25)} L${f(xr + 4)},${f(yr + (yr - yl) * 0.25)}" stroke="${F.paper}" stroke-width="${spec.lidLine || 2}" stroke-linecap="round"/></g>`;
    }
    s = clip + s;
  }
  return spec.tilt ? `<g transform="rotate(${spec.tilt} ${cx} ${cy})">${s}</g>` : s;
}

/* Both eyes of a three-quarter face: the near eye, and the far eye past
   the bridge of the nose, narrower because it turns away. A wink closes
   only the near eye; every other face moves both. */
export function eyesSvg(specs, face, seed, F) {
  const list = Array.isArray(specs) ? specs : [specs];
  return list.map((sp, k) => eyeSvg(sp, k > 0 && face === "wink" ? "original" : face, `${seed}-${k}`, F)).join("");
}
