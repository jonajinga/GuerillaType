/* The Keyboards shelves' portraits (plans/shop-items.md, release A): a
   whole keyboard drawn from its definition, seen from the front and a
   little above, with depth; and each part drawn as that part: a set of
   keycaps, an empty case, one artisan key, a coiled cable, a wrist rest,
   a row of caps from the side, a switch and its sound, lit keys, a desk
   mat. Colors are data (art/tokens.mjs), so ten drawings make every
   portrait, and a keyboard made with a partner is drawn from its
   definition by the same code. */
import { COLORWAYS, CASES, CABLES, RESTS } from "../tokens.mjs";
import { markSvg } from "../../lib/og/picture.js";
import { EDGE, f, hi, lo, rimOf, rimLine, isDark, ol, p, line, circ, rect, tilt, box, form, cord, metal, declare, mix, BRASS, STEEL, WOOD, SAND, CREAM } from "./kit.mjs";

/* The site's own board is ink and paper: ink caps in a paper case. */
const INK_CAP = "#1E1E1E", PAPER_CASE = "#F7F4EC", DARK = "#1A0E06";
const MATS = { olive: "#6B7A3A", navy: "#2F4A78", sand: "#CDB98A", charcoal: "#3A3D40" };
const GLOW = { accent: "#F2C230", ink: "#F7F4EC", amber: "#F2B24A", green: "#58B368", blue: "#5B9BE0", violet: "#8A6CD8" };

/* ---- A whole keyboard ---- */

/* The rows of each form, in key units: a kind (a alpha, m modifier, x
   accent, s space, g a gap), a width, and a count after "*". */
const MAIN = ["a*13 m2", "m1.5 a*12 a1.5", "m1.75 a*11 x2.25", "m2.25 a*10 m2.75", "m1.25*3 s6.25 m1.25*4"];
const NAV = " g.25 m*3";
const ROWS = {
  60: ["x a*12 m2", ...MAIN.slice(1)],
  75: ["x m*15", "a*13 m2 m", "m1.5 a*12 a1.5 m", "m1.75 a*11 x2.25 m", "m2.25 a*10 m1.75 m*2", "m1.25*3 s6.25 m*6"],
  tkl: ["x g1 m*4 g.5 m*4 g.5 m*4 g.25 m*3", MAIN[0] + NAV, MAIN[1] + NAV, MAIN[2], MAIN[3] + " g1.25 m", MAIN[4] + NAV],
  full: ["x g1 m*4 g.5 m*4 g.5 m*4 g.25 m*3", MAIN[0] + NAV + " g.25 m*4", MAIN[1] + NAV + " g.25 a*3 m", MAIN[2] + " g3.5 a*3 m", MAIN[3] + " g1.25 m g1.25 a*3 x", MAIN[4] + NAV + " g.25 a2 a x"],
  ortho: ["m a*10 m", "m a*10 m", "m a*10 x", "m*4 s2 s2 m*4"],
};
const SPLIT = [["x a*5", "m1.5 a*5", "m1.75 a*5", "m2.25 a*5", "g1.5 m1.25*3 s2"], ["a*7 m2", "a*7 m1.5", "a*6 x2.25", "a*5 m2.75", "s2.75 m1.25*4"]];
/* A form with its function row set apart. */
const LIFT = { tkl: 0.25, full: 0.25 };
/* The depth of a case's front edge. */
const LIP = 3.2;

function keysOf(rows, lift = 0, right = false) {
  const list = [];
  let W = 0;
  const parsed = rows.map((row) => {
    const ks = [];
    let x = 0;
    for (const tok of row.split(" ")) {
      const m = /^([amxsg])([\d.]*)(?:\*(\d+))?$/.exec(tok);
      const w = m[2] ? +m[2] : 1;
      for (let i = 0; i < (m[3] ? +m[3] : 1); i++) { if (m[1] !== "g") ks.push({ x, w, k: m[1] }); x += w; }
    }
    W = Math.max(W, x);
    return { ks, x };
  });
  parsed.forEach(({ ks, x }, r) => { for (const k of ks) list.push({ ...k, x: k.x + (right ? W - x : 0), y: r + (r > 0 ? lift : 0) }); });
  return { list, W, H: rows.length + lift };
}

/* The colors of a definition: its case and the four kinds of key. */
function colorsOf(def) {
  const kc = def.keycaps || {}, cs = def.case || {};
  const cw = kc.colorway ? COLORWAYS[kc.colorway] : null, c = cw ? cw.colors : kc.alphas ? kc : null;
  const mat = cs.material && CASES[cs.material];
  const own = cs.color || (mat && mat.color);
  if (!c) return { case: own || PAPER_CASE, a: INK_CAP, m: INK_CAP, x: INK_CAP, s: INK_CAP };
  const sp = (kc.keys && kc.keys._space) || c.space || c.mods || c.alphas;
  return { case: own || c.case || PAPER_CASE, a: c.alphas, m: c.mods || c.alphas, x: c.accent || c.mods || c.alphas, s: sp };
}
/* The light a board carries along its front edge, when it has one. */
function glowOf(def) {
  if (def.alive === "daylight") return ["#8FC7E8", "#F2B24A"];
  if (def.alive === "rhythm") return [colorsOf(def).x];
  const g = def.case && def.case.glow;
  return g && GLOW[g] ? [GLOW[g]] : null;
}

/* One block of keys in its case, with its top left corner at x0, y0: the
   case with its front edge, then the keys, each color one path drawn
   twice (its side, then its top). `k` is the seed of its ids. */
function block(k, keys, x0, y0, u, C, glow) {
  const b = 1.5, ry = u * 0.84, gap = Math.max(0.3, u * 0.15), side = ry * 0.22, d = LIP;
  const w = keys.W * u + 2 * b, h = keys.H * ry + 2 * b;
  const by = {};
  for (const q of keys.list) {
    const X = x0 + b + q.x * u + gap / 2, Y = y0 + b + q.y * ry + gap / 2 - side * 0.4;
    (by[C[q.k]] ||= []).push(`M${f(X)} ${f(Y)}h${f(q.w * u - gap)}v${f(ry - gap - side)}h${f(gap - q.w * u)}z`);
  }
  const outer = box(x0, y0, w, h + d, 2.2);
  let s = p(outer, lo(C.case)) + p(box(x0, y0, w, h, 2.2), C.case) + line(`M${f(x0 + 2)} ${f(y0 + 0.9)}H${f(x0 + w - 2)}`, hi(C.case), 0.8);
  if (glow) glow.forEach((g, i) => { const a = x0 + 2.4 + (w - 4.8) * i / glow.length, e = x0 + 2.4 + (w - 4.8) * (i + 1) / glow.length; s += line(`M${f(a)} ${f(y0 + h + d - 1.2)}H${f(e)}`, g, 1.1); });
  s += rimLine(outer, C.case) + p(outer, "none", ol());
  const ids = Object.keys(by);
  s += `<defs>${ids.map((c, i) => `<path id="${k}${i}" d="${by[c].join("")}"/>`).join("")}</defs>`
    + ids.map((c, i) => `<use href="#${k}${i}" y="${f(side)}" fill="${lo(lo(c))}"/><use href="#${k}${i}" fill="${c}"/>`).join("");
  return { s, w, h: h + d };
}

/* The typewriter: round caps with chrome rings on a sloped body, each row
   one dotted line; with a carriage, its roller and a sheet of paper. */
function typewriter(def, C) {
  const cap = C.a === INK_CAP && C.case === PAPER_CASE ? INK_CAP : C.a, top = def.alive === "carriage" ? 15 : 11;
  const body = `M8.6 ${top}H39.4Q41.6 ${top} 42 ${top + 2.2}L45 ${top + 21.6}Q45.4 ${top + 25} 42 ${top + 25}H6Q2.6 ${top + 25} 3 ${top + 21.6}L6 ${top + 2.2}Q6.4 ${top} 8.6 ${top}Z`;
  let s = "";
  if (def.alive === "carriage") {
    s += form("M15 3.4H33V15H15Z", "#FBF7EC") + line("M18 7H30M18 10H27", mix("#FBF7EC", DARK, 0.3), 0.9)
      + form(box(6, 10.6, 36, 5.4, 2.7), "#34373B") + line("M9 12.2H38", rimOf("#34373B"), 0.8)
      + cord("M7 13.2L4.6 7.6", STEEL, 1.4) + circ(4.8, 7.2, 1.7, `fill="${STEEL}" ${ol(1.2)}`);
  }
  s += p(body, C.case) + p(`M30 ${top}H39.4Q41.6 ${top} 42 ${top + 2.2}L45 ${top + 21.6}Q45.4 ${top + 25} 42 ${top + 25}H34Q36 ${top + 12} 30 ${top}Z`, lo(C.case))
    + line(`M9.4 ${top + 1.2}H34`, hi(C.case), 0.9) + p(`M4.6 ${top + 19.6}H43.4L44 ${top + 22.4}Q44 ${top + 24} 42 ${top + 24}H6Q4 ${top + 24} 4 ${top + 22.4}Z`, lo(lo(C.case)))
    + rimLine(body, C.case) + p(body, "none", ol());
  [11, 11, 10, 9].forEach((n, r) => {
    const y = top + 4.6 + r * 3.9, x = 24 - (n - 1) * 1.55 + (r % 2 ? 0.6 : -0.4), d = `M${f(x)} ${f(y)}h${f((n - 1) * 3.1 + 0.2)}`;
    s += line(d, EDGE, 3.5, `stroke-dasharray="0 3.1"`) + line(d, STEEL, 2.7, `stroke-dasharray="0 3.1"`) + line(d, r === 0 && C.x !== cap ? C.x : cap, 1.7, `stroke-dasharray="0 3.1"`);
  });
  s += rect(13, top + 19.2, 22, 3, 1.5, `fill="${C.s === INK_CAP ? cap : C.s}" ${ol(1.2)}`);
  return s;
}

function board(k, def) {
  const C = colorsOf(def), glow = glowOf(def), form_ = String(def.form || "60");
  let s;
  if (form_ === "typewriter") s = typewriter(def, C);
  else if (form_ === "split") {
    const L = keysOf(SPLIT[0]), R = keysOf(SPLIT[1], 0, true), u = 2;
    const wl = L.W * u + 3, wr = R.W * u + 3, h = 5 * u * 0.84 + 3 + LIP;
    const l = block(k + "l", L, 0, 0, u, C, glow), r = block(k + "r", R, 0, 0, u, C, glow);
    s = `<g transform="translate(${f(21.3 - wl)} ${f(24.6 - h / 2)}) rotate(7 ${f(wl / 2)} ${f(h / 2)})">${l.s}</g><g transform="translate(23.9 ${f(23.6 - h / 2)}) rotate(-7 ${f(wr / 2)} ${f(h / 2)})">${r.s}</g>`;
  } else {
    const keys = keysOf(ROWS[form_] || ROWS[60], LIFT[form_] || 0), u = 37.4 / keys.W;
    const h = keys.H * u * 0.84 + 3 + LIP, b = block(k, keys, 3.8, 24 - h / 2, u, C, glow);
    s = tilt(-7, b.s);
  }
  return { s, s24: board24(def, C), ...declare(C.case) };
}
function board24(def, C) {
  const one = (x, w, cols, first) => {
    let t = form(box(x, 6.6, w, 11.8, 1.6), C.case, 1.5);
    const key = isDark(C.case) && isDark(C.a) ? rimOf(C.a) : C.a;
    const dx = (w - 2.6) / cols;
    for (let r = 0; r < 3; r++) for (let i = 0; i < cols; i++) t += rect(x + 1.5 + i * dx, 8.5 + r * 2.9, dx - 0.7, 2, 0.4, `fill="${first && r === 0 && i === 0 ? C.x : key}"`);
    return t;
  };
  if (def.form === "typewriter") {
    let t = form("M5 6.4H19L22.4 18.4H1.6Z", C.case, 1.5);
    const cap = C.a;
    for (let r = 0; r < 3; r++) t += line(`M${f(6.4 - r * 0.7)} ${f(9.4 + r * 3)}h${f(11.2 + r * 1.4)}`, cap, 1.9, `stroke-dasharray="0 ${f((11.2 + r * 1.4) / 4)}"`);
    return t;
  }
  if (def.form === "split") return `<g transform="rotate(6 6.4 12)">${one(1.4, 9.8, 3, true)}</g><g transform="rotate(-6 17.6 12)">${one(12.8, 9.8, 3, false)}</g>`;
  return `<g transform="rotate(-7 12 12)">${one(1.6, 20.8, 6, true)}</g>`;
}

/* ---- A keycap, from the front and above: its skirt and its top ---- */
function cap(x, y, w, h, c, mark = "") {
  const X = (t) => f(x + w * t), Y = (t) => f(y + h * t);
  const skirt = `M${X(0.02)} ${Y(0.86)}L${X(0.135)} ${Y(0.1)}Q${X(0.153)} ${Y(0)} ${X(0.247)} ${Y(0)}H${X(0.753)}Q${X(0.847)} ${Y(0)} ${X(0.865)} ${Y(0.1)}L${X(0.98)} ${Y(0.86)}Q${X(1)} ${Y(1)} ${X(0.888)} ${Y(1)}H${X(0.112)}Q${X(0)} ${Y(1)} ${X(0.02)} ${Y(0.86)}Z`;
  const shade = `M${X(0.6)} ${Y(0)}H${X(0.753)}Q${X(0.847)} ${Y(0)} ${X(0.865)} ${Y(0.1)}L${X(0.98)} ${Y(0.86)}Q${X(1)} ${Y(1)} ${X(0.888)} ${Y(1)}H${X(0.72)}Z`;
  const top = box(x + w * 0.165, y + h * 0.034, w * 0.67, h * 0.69, w * 0.105);
  return p(skirt, lo(c)) + p(shade, lo(lo(c))) + rimLine(skirt, c) + p(skirt, "none", ol())
    + p(top, c) + p(top, "none", ol(1.2)) + line(`M${X(0.25)} ${Y(0.115)}H${X(0.6)}`, isDark(c) ? rimOf(c) : "#FFFFFF", 0.9) + mark;
}
const cap24 = (c, mark = "") => form("M3.4 19.6L5.6 5.6Q5.8 4 7.4 4H16.6Q18.2 4 18.4 5.6L20.6 19.6Q20.8 21.4 19 21.4H5Q3.2 21.4 3.4 19.6Z", lo(c), 1.5) + rect(6.6, 4.8, 10.8, 10.6, 1.8, `fill="${c}" stroke="${isDark(c) ? rimOf(c) : EDGE}" stroke-width="1"`) + mark;

/* A set of keycaps: three loose caps, a letter key, a modifier and the accent. */
function keycaps(k, def) {
  const c = COLORWAYS[def.keycaps.colorway].colors;
  const legend = line("M11.4 30.6L15.6 21.4L19.8 30.6M13 27.4H18.2", c.legend, 1.5);
  const s = cap(21.6, 4.6, 22.4, 19.6, c.mods) + cap(27.4, 22.6, 17.6, 16.4, c.accent, line("M33.6 30.4H38.6", c.accentLegend || c.legend, 1.3)) + cap(2.6, 16.4, 26, 23.6, c.alphas, legend);
  return { s: `<g transform="translate(-1.2 0.6)">${tilt(-6, s, 24, 23)}</g>`, s24: cap24(c.alphas, circ(12, 10.1, 3, `fill="${c.accent}"`)), ...declare(c.alphas) };
}

/* An empty case: a tray with its plate and the holes the switches sit in. */
function caseOf(k, def) {
  const M = CASES[def.case.material], c = M.color, wood = M.kind === "wood", clear = M.kind === "acrylic";
  const plate = clear ? mix(c, "#FFFFFF", 0.45) : wood ? "#3B2A1C" : mix(c, DARK, 0.5), hole = clear ? mix(c, "#274A5A", 0.45) : mix(plate, DARK, 0.55);
  const outer = box(3.5, 11.6, 41, 24.4, 3.2);
  let s = (M.kind === "metal" ? `<defs>${metal(k + "a", c)}</defs>` : "") + p(outer, lo(c)) + p(box(3.5, 11.6, 41, 20.6, 3.2), M.kind === "metal" ? `url(#${k}a)` : c);
  if (wood) {
    s += line("M5 15.2C16 14 30 16 43 14.6M5 29.6C16 28.4 30 30.4 43 29", M.grain, 0.8)
      + p("M6.4 32.6L7.6 35.4H10L11.2 32.6ZM36.8 32.6L38 35.4H40.4L41.6 32.6Z", M.end);
  }
  s += rect(6.9, 14.6, 34.2, 14.6, 1.6, `fill="${plate}" stroke="${lo(lo(c))}" stroke-width="1"`);
  for (let r = 0; r < 4; r++) s += `<path d="M${f(8.7 + (r % 2) * 0.8)} ${f(17.1 + r * 3.2)}h30.2" fill="none" stroke="${hole}" stroke-width="2" stroke-dasharray="2 1.2"/>`;
  s += line("M6.2 12.8H38", clear ? "#FFFFFF" : hi(c), 0.9) + (clear ? line("M35.4 13.4L32 18M38.6 13.4L36.6 16.2", "#FFFFFF", 1) : "")
    + rimLine(outer, c) + p(outer, "none", ol())
    + rect(21, 9.4, 6, 3.4, 1, `fill="${STEEL}" ${ol(1.2)}`);
  const s24 = `<g transform="rotate(-7 12 12)">` + form(box(1.6, 6, 20.8, 12.6, 1.8), c, 1.5) + rect(4.4, 8.4, 15.2, 6.4, 0.8, `fill="${isDark(c) ? mix(c, "#FFFFFF", 0.4) : plate}"`) + line("M5.8 10.4H18.2M5.8 12.8H18.2", hole, 1.2, `stroke-dasharray="1.2 1"`) + `</g>`;
  return { s: tilt(-7, s), s24, ...declare(c) };
}

/* One artisan key: a keycap with its figure on top. */
const ARTISAN = {
  gorilla: { cap: "#C9A25A" }, banana: { cap: "#6E7D2C" }, coin: { cap: "#3A5286" }, leaf: { cap: "#DDE5C8" },
};
/* The site's own head, for a page that gives no picture: the mark's paths
   (lib/og/picture.js), each point set to the nearest whole one of the 176
   the head is drawn across and written as a step from the last, so it is
   light. The smallest leaves out the parts too fine for it. */
const FINE = /^(nose|ear|cheek|iris|pupil|glint|nostril-left|nostril-right|crease|lip|eye)$/;
function steps(d) {
  let x = 0, y = 0, out = "";
  for (const [, c, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    if (c === "Z") { out += "z"; continue; }
    const n = (rest.match(/-?[\d.]+/g) || []).map((v) => Math.round(+v)), per = c === "C" ? 6 : 2;
    for (let i = 0; i < n.length; i += per) {
      const q = n.slice(i, i + per).map((v, k) => (c === "M" ? v : v - (k % 2 ? y : x)));
      out += (c === "M" ? "M" : c.toLowerCase()) + q.join(" ").replace(/ -/g, "-");
      x = n[i + per - 2]; y = n[i + per - 1];
    }
  }
  return out;
}
let own = null;
function ownHead(small) {
  if (!own) own = [...markSvg({ cut: "head", disc: false, ink: "#111111", paper: "#FFFFFF", size: 24 }).matchAll(/<path data-part="([^"]*)" ([^>]*?) ?d="([^"]*)"\/>/g)].map(([, id, paint, d]) => ({ id, paint: paint.replace(/#111111/g, "#111").replace(/#FFFFFF/g, "#FFF"), d: steps(d) }));
  return `<svg viewBox="250 70 176 176" width="1" height="1"><clipPath id="§c"><circle cx="338" cy="158" r="88"/></clipPath><g clip-path="url(#§c)">${own.filter((q) => !small || !FINE.test(q.id)).map((q) => `<path ${q.paint} d="${q.d}"/>`).join("")}</g></svg>`;
}
/* The picture in its circle, `d` across: the one a page gives (the reader's
   own, keyboards/face-key.js), or the site's own head. */
function faceOn(cx, cy, d, face, small) {
  const at = (v) => f(v - d / 2);
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(d / 2 + 0.5)}" fill="#111111"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(d / 2)}" fill="#FFFFFF"/>`
    + (face || ownHead(small)).replace(/^<svg ([^>]*?)width="[^"]*" height="[^"]*"/, (m, b) => `<svg ${b}x="${at(cx)}" y="${at(cy)}" width="${f(d)}" height="${f(d)}"`);
}
function figure(shape, cx, cy, r, small, face) {
  const w = small ? 1 : 1.2;
  if (shape === "banana") {
    const d = `M${f(cx - r)} ${f(cy - r * 0.35)}C${f(cx - r * 0.55)} ${f(cy + r * 1.05)} ${f(cx + r * 0.75)} ${f(cy + r * 0.9)} ${f(cx + r)} ${f(cy - r * 0.75)}C${f(cx + r * 0.45)} ${f(cy + r * 0.2)} ${f(cx - r * 0.4)} ${f(cy + r * 0.25)} ${f(cx - r)} ${f(cy - r * 0.35)}Z`;
    return p(d, "#F6D24A", ol(w)) + (small ? "" : line(`M${f(cx - r * 0.7)} ${f(cy + r * 0.2)}C${f(cx - r * 0.2)} ${f(cy + r * 0.62)} ${f(cx + r * 0.45)} ${f(cy + r * 0.5)} ${f(cx + r * 0.8)} ${f(cy - r * 0.2)}`, "#C99A1E", 1) + circ(cx + r, cy - r * 0.78, 0.9, `fill="#7A5A12"`));
  }
  if (shape === "coin") {
    return circ(cx, cy, r, `fill="${BRASS}" ${ol(w)}`) + (small ? "" : circ(cx, cy, r * 0.7, `fill="none" stroke="${lo(BRASS)}" stroke-width="1"`)
      + line(`M${f(cx + r * 0.3)} ${f(cy - r * 0.28)}A${f(r * 0.4)} ${f(r * 0.4)} 0 1 0 ${f(cx + r * 0.38)} ${f(cy + r * 0.06)}H${f(cx + r * 0.06)}`, "#6A5007", 1.3) + line(`M${f(cx - r * 0.72)} ${f(cy - r * 0.3)}A${f(r * 0.8)} ${f(r * 0.8)} 0 0 1 ${f(cx - r * 0.2)} ${f(cy - r * 0.76)}`, hi(BRASS), 1));
  }
  if (shape === "leaf") {
    const G = "#3E8E4F", a = `${f(cx - r)} ${f(cy + r * 0.75)}`, b = `${f(cx + r)} ${f(cy - r * 0.85)}`;
    return p(`M${a}C${f(cx - r * 1.2)} ${f(cy - r * 0.45)} ${f(cx - r * 0.2)} ${f(cy - r * 0.85)} ${b}C${f(cx + r * 1.05)} ${f(cy + r * 0.5)} ${f(cx + r * 0.3)} ${f(cy + r)} ${a}Z`, G, ol(w))
      + (small ? "" : p(`M${b}C${f(cx + r * 1.05)} ${f(cy + r * 0.5)} ${f(cx + r * 0.3)} ${f(cy + r)} ${a}C${f(cx - r * 0.2)} ${f(cy + r * 0.45)} ${f(cx + r * 0.6)} ${f(cy - r * 0.1)} ${b}Z`, lo(G)) + line(`M${a}L${b}`, hi(G), 0.9));
  }
  return faceOn(cx, cy, r * 2.3, face, small);
}
function artisan(k, def, face) {
  const shape = (def.artisan && def.artisan.shape) || "gorilla", c = (ARTISAN[shape] || ARTISAN.gorilla).cap;
  return { s: cap(5.4, 7.4, 37.2, 33.2, c, figure(shape, 24, 20, 8.8, false, face)), s24: cap24(c, figure(shape, 12, 10.1, 4, true, face)), ...declare(c) };
}

/* A coiled cable, with its two plugs. */
function cable(k, def) {
  const c = CABLES[def.cable];
  let s = cord("M5 12C8.6 12.4 9.4 20 12.6 25", c, 2);
  for (let i = 0; i < 7; i++) s += cord(`M${f(11.4 + i * 3.3)} 26a3.6 6.4 0 1 0 7.2 0a3.6 6.4 0 1 0 -7.2 0Z`, i % 2 || isDark(c) ? c : hi(c), 2);
  s += cord("M37.4 27C40 31 40 35 37.2 38.6", c, 2)
    + rect(1.8, 4.6, 6.4, 8.6, 1.2, `fill="${STEEL}" ${ol()}`) + line("M3.6 6.8H6.4", hi(STEEL), 1)
    + rect(33.6, 38.4, 6.4, 7, 1.2, `fill="${STEEL}" ${ol()}`) + rect(32.8, 36.6, 8, 3, 1, `fill="${lo(STEEL)}" ${ol(1.2)}`);
  let s24 = cord("M3.6 5.4C5.4 6 5.4 10 7 12.4", c, 2, 1.1);
  for (let i = 0; i < 4; i++) s24 += cord(`M${f(6.6 + i * 3.1)} 13a2 4 0 1 0 4 0a2 4 0 1 0 -4 0Z`, c, 2, 1.1);
  s24 += cord("M19.8 13.4C21 15.4 20.8 17.4 19.6 19", c, 2, 1.1) + rect(2, 1.8, 3.4, 4.4, 0.7, `fill="${hi(STEEL)}" ${ol(1.5)}`) + rect(17.8, 18.4, 3.6, 3.8, 0.7, `fill="${hi(STEEL)}" ${ol(1.5)}`);
  return { s: `<g transform="translate(3 -1)">${s}</g>`, s24, ...declare(c) };
}

/* A wrist rest: a walnut bar, or a leather cushion on its board. */
function rest(k, def) {
  const R = RESTS[def.rest], c = R.color;
  let s, s24;
  if (def.rest === "leather") {
    const pad = "M6 31C3.4 23 6 16.6 12.4 16.6H35.6C42 16.6 44.6 23 42 31Z";
    s = form(box(3, 30, 42, 5.4, 1.8), "#3B2A1C") + p(pad, c) + p("M30 16.6H35.6C42 16.6 44.6 23 42 31H26C31 27.4 32.4 22 30 16.6Z", lo(c))
      + p("M8.4 23.4C8.6 20.6 10.4 19.2 13 19.2H20C14 20 10.6 21.4 8.4 23.4Z", hi(c))
      + line("M18.4 17.4C17.2 22 17.2 26 18.4 30M29.6 17.4C30.8 22 30.8 26 29.6 30", lo(lo(c)), 1.2)
      + line("M8 28.2H40", R.stitch, 1, `stroke-dasharray="1.6 1.6"`)
      + rimLine(pad, c) + p(pad, "none", ol());
    s24 = `<g transform="rotate(-7 12 12)">` + form(box(1.6, 14.4, 20.8, 3.4, 1), "#3B2A1C", 1.5) + form("M3.2 15C2 10.6 3.6 7.6 7 7.6H17C20.4 7.6 22 10.6 20.8 15Z", c, 1.5) + line("M5 13H19", R.stitch, 0.9, `stroke-dasharray="1.2 1.2"`) + `</g>`;
  } else {
    const outer = box(3, 18, 42, 12.4, 3);
    s = p(outer, lo(c)) + p(box(3, 18, 42, 8.6, 3), c) + p("M34 18H42Q45 18 45 21V23.6Q45 26.6 42 26.6H30Q34 23 34 18Z", mix(c, DARK, 0.12))
      + line("M6 20.6C14 19.6 22 21.4 31 20.2M7 23.6C16 22.8 27 24.4 41 23", R.grain, 0.8) + line("M6 19.2H36", hi(c), 0.9)
      + rimLine(outer, c) + p(outer, "none", ol());
    s24 = `<g transform="rotate(-7 12 12)">` + form(box(1.6, 8.6, 20.8, 6.8, 1.8), c, 1.5) + line("M4.4 12H18", R.grain, 0.9) + `</g>`;
  }
  return { s: `<g transform="translate(${def.rest === "leather" ? -0.8 : 0} 0)">${tilt(-7, s)}</g>`, s24, ...declare(c) };
}

/* A keycap profile: a row of caps from the side, on their plate. */
function profile(k, def) {
  const round = def.profile === "round", c = round ? "#DCCB9C" : "#EFE7D2", accent = round ? "#1F8585" : "#C8372D";
  let s = form(box(3, 36, 42, 5, 1.6), STEEL) + line("M5 37.4H42", hi(STEEL), 0.8), s24 = form(box(1.6, 17.6, 20.8, 3, 0.9), STEEL, 1.5);
  if (round) {
    [5, 18.5, 32].forEach((x, i) => {
      const col = i === 1 ? accent : c, d = `M${x} 36L${x + 0.9} 26C${x + 0.9} 16.6 ${x + 10.1} 16.6 ${x + 10.1} 26L${x + 11} 36Z`;
      s += p(d, col) + p(`M${x + 6.6} 19.4C${x + 9.4} 20.6 ${x + 10.1} 23 ${x + 10.1} 26L${x + 11} 36H${x + 7.4}C${x + 8.6} 30 ${x + 8.4} 24 ${x + 6.6} 19.4Z`, lo(col))
        + line(`M${x + 2.8} 24.6C${x + 3} 22.4 ${x + 4} 21 ${x + 5.4} 20.4`, hi(col), 1.1) + p(d, "none", ol());
    });
    [2.6, 9.2, 15.8].forEach((x, i) => { s24 += form(`M${x} 17.6L${x + 0.4} 12.4C${x + 0.4} 7.4 ${x + 5.2} 7.4 ${x + 5.2} 12.4L${x + 5.6} 17.6Z`, i === 1 ? accent : c, 1.5); });
  } else {
    [[5, 17.6, 20.8], [15.2, 22.6, 24.2], [25.4, 25.4, 25], [35.6, 24, 20.6]].forEach(([x, yl, yr], i) => {
      const col = i === 3 ? accent : c, d = `M${x} 36L${x + 1.1} ${yl}L${x + 7.3} ${yr}L${x + 8.4} 36Z`;
      s += p(d, col) + p(`M${x + 5.6} ${f(yl + (yr - yl) * 0.72)}L${x + 7.3} ${yr}L${x + 8.4} 36H${x + 5.6}Z`, lo(col)) + line(`M${x + 2} ${f(yl + 1.6)}V${f(yl + 6)}`, hi(col), 1) + p(d, "none", ol());
    });
    [[2.4, 7.4, 9.2], [7.6, 10.4, 11.2], [12.8, 11.8, 11.6], [18, 11, 9]].forEach(([x, yl, yr], i) => { s24 += form(`M${x} 17.6L${x + 0.5} ${yl}L${x + 3.5} ${yr}L${x + 4} 17.6Z`, i === 3 ? accent : c, 1.5); });
  }
  return { s, s24, ...declare(c) };
}

/* A voice: the switch under a key, and the sound it makes; the
   typewriter's is a struck key on its lever. */
function voice(k, def) {
  const arc = (cx, cy, r, a0, a1) => { const q = (a) => `${f(cx + r * Math.cos(a * Math.PI / 180))} ${f(cy + r * Math.sin(a * Math.PI / 180))}`; return `M${q(a0)}A${r} ${r} 0 0 1 ${q(a1)}`; };
  if (def.voice === "typewriter") {
    const face = "#F1E6C8";
    const s = cord("M19 28V38", STEEL, 2.6) + form(box(5, 37, 28, 5, 2.2), STEEL) + line("M7.4 38.6H30", hi(STEEL), 0.9)
      + circ(19, 17, 13.4, `fill="${STEEL}" ${ol()}`) + circ(19, 17, 9.8, `fill="${face}" stroke="${lo(STEEL)}" stroke-width="1.2"`)
      + p("M27.4 12.2A9.8 9.8 0 0 1 15.6 26.2A12.2 12.2 0 0 0 27.4 12.2Z", mix(face, DARK, 0.14)) + line("M9.6 12.6A10.4 10.4 0 0 1 14.6 7.6", "#FFFFFF", 1.4)
      + line("M15 21.6L19 12.4L23 21.6M16.6 18.4H21.4", "#33322E", 1.7)
      + form("M33.6 31.4C33.6 23.4 45 23.4 45 31.4Z", BRASS) + line("M36 28.4C36.4 26.8 37.4 25.8 38.8 25.4", hi(hi(BRASS)), 1) + form(box(32.4, 30.6, 13.6, 2.8, 1.2), lo(BRASS), 1.4) + circ(39.3, 23.6, 1.5, `fill="${BRASS}" ${ol(1.2)}`)
      + cord("M36.4 17.6L35.2 14.6M40 16.6V13.2M43.4 17.6L44.8 14.8", "#F2B24A", 1.2);
    const s24 = cord("M9 14V19", STEEL, 1.6, 1.4) + form(box(2.4, 18.4, 13.4, 3, 1.2), STEEL, 1.5) + circ(9, 8.6, 6.6, `fill="${STEEL}" ${ol(1.5)}`) + circ(9, 8.6, 4.2, `fill="${face}"`) + form("M16.4 16.4C16.4 11.4 22.6 11.4 22.6 16.4Z", BRASS, 1.3);
    return { s: `<g transform="translate(-1.2 1.6)">${s}</g>`, s24, ...declare(face) };
  }
  const deep = def.voice === "deep", c = deep ? "#3A3D42" : "#E9E4D4", stem = deep ? "#C8372D" : "#1F8585", wave = deep ? "#C8372D" : "#1F8585";
  const sw = (s0) => cord("M11.6 37V43M22.4 37V43", BRASS, 1.6)
    + (deep ? "" : form(box(3, 34.6, 28, 6.4, 3.2), "#C9B67A") + line("M6 37H27", hi("#C9B67A"), 0.9))
    + form(box(6, 22.4, 22, deep ? 15.6 : 13.4, 2.2), c) + p(`M21 22.4H25.8Q28 22.4 28 24.6V${deep ? 35.8 : 33.6}Q28 ${deep ? 38 : 35.8} 25.8 ${deep ? 38 : 35.8}H19Q22 30 21 22.4Z`, lo(c))
    + form("M8 22.4L10.6 13.6H23.4L26 22.4Z", deep ? "#4A4E55" : "#F7F4EC") + line("M11.6 15H20", deep ? rimOf(c) : "#FFFFFF", 0.9)
    + form("M14.6 13.6V5H19.4V13.6Z", stem, 1.6) + form(box(11.6, 7.4, 10.8, 3.2, 1), stem, 1.6) + s0;
  const s = deep
    ? sw(cord(arc(21, 24, 13.6, -38, 38), wave, 2.2) + cord(arc(21, 24, 19, -40, 40), wave, 2.2) + cord(arc(21, 24, 24.2, -36, 36), mix(wave, "#FFFFFF", 0.3), 2))
    : sw(cord(arc(22, 22, 12, -24, 24), wave, 1.8) + cord(arc(22, 22, 17.6, -15, 15), mix(wave, "#FFFFFF", 0.35), 1.6));
  const s24 = form(box(2.4, 11.4, 11.6, 8.6, 1.4), c, 1.5) + form("M6.4 11.4V3.6H10V11.4Z", stem, 1.2)
    + cord(arc(10, 12, 8, -34, 34), wave, 1.9, 1.1) + (deep ? cord(arc(10, 12, 12, -34, 34), wave, 1.9, 1.1) : "");
  return { s: `<g transform="translate(${deep ? -2 : 4} 0)">${s}</g>`, s24, ...declare(c) };
}

/* Lights: keys seen from above, lit as the mode lights them. */
const lit = (x, y, s, c, glow) => form(box(x, y, s, s, s * 0.2), lo(c)) + rect(x + s * 0.13, y + s * 0.09, s * 0.74, s * 0.72, s * 0.15, `fill="${glow || c}" stroke="${lo(lo(c))}" stroke-width=".8"`) + line(`M${f(x + s * 0.26)} ${f(y + s * 0.2)}H${f(x + s * 0.62)}`, "#FFFFFF", 0.9);
function lights(k, def) {
  const mode = def.lights.mode, C = "#F1ECDD", teal = "#1F8585", violet = "#7A5CC8", amber = "#F2B24A";
  const ring = (r, c, w) => cord(`M${f(24 - r)} 24a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`, c, w);
  let s, s24;
  if (mode === "ripple") {
    s = ring(19.4, mix(teal, "#FFFFFF", 0.45), 1.8) + ring(13.4, teal, 2.4) + lit(16.4, 16.4, 15.2, C, mix(teal, "#FFFFFF", 0.6));
    s24 = cord("M2.6 12a9.4 9.4 0 1 0 18.8 0a9.4 9.4 0 1 0 -18.8 0Z", teal, 1.6, 1.4) + form(box(7.4, 7.4, 9.2, 9.2, 1.8), mix(teal, "#FFFFFF", 0.6), 1.5);
  } else if (mode === "wave") {
    s = cord("M5.2 28C9 10 15 10 24 24", violet, 3.2) + cord("M24 24C33 38 39 38 42.8 20", amber, 3.2)
      + lit(4.6, 26.4, 12.4, C, mix(violet, "#FFFFFF", 0.55)) + lit(17.8, 17.8, 12.4, C, mix(mix(violet, amber, 0.5), "#FFFFFF", 0.55)) + lit(31, 9.2, 12.4, C, mix(amber, "#FFFFFF", 0.5));
    s24 = cord("M2 15C4.6 5.6 8 5.6 12 12", violet, 1.8, 1.4) + cord("M12 12C16 18.4 19.4 18.4 22 9", amber, 1.8, 1.4) + form(box(8.2, 8.2, 7.6, 7.6, 1.5), mix(amber, "#FFFFFF", 0.5), 1.5);
  } else if (mode === "cycle") {
    const hues = ["#D8402F", "#F2B24A", "#58B368", "#1F8585", "#5B9BE0", "#8A6CD8"], q = (r, a) => `${f(24 + r * Math.cos(a * Math.PI / 180))} ${f(24 + r * Math.sin(a * Math.PI / 180))}`;
    s = hues.map((h, i) => cord(`M${q(18.4, i * 60 - 82)}A18.4 18.4 0 0 1 ${q(18.4, i * 60 - 38)}`, h, 3.2)).join("") + lit(16.4, 16.4, 15.2, C, "#FBF7EC");
    const q2 = (a) => `${f(12 + 9 * Math.cos(a * Math.PI / 180))} ${f(12 + 9 * Math.sin(a * Math.PI / 180))}`;
    s24 = [hues[0], hues[2], hues[4]].map((h, i) => cord(`M${q2(i * 120 - 140)}A9 9 0 0 1 ${q2(i * 120 - 40)}`, h, 1.8, 1.4)).join("") + form(box(8, 8, 8, 8, 1.6), "#FBF7EC", 1.5);
  } else {
    const warm = "#F6B93B";
    s = lit(3.4, 29.6, 14, C, "#F3E9CF") + lit(16, 18.4, 14, C, mix(warm, "#FFFFFF", 0.5))
      + cord("M36.2 6.6V4.6M42.6 9.4L44 8M29.8 9.4L28.4 8", warm, 1.4) + lit(28.6, 7.4, 15, C, warm);
    s24 = form(box(2, 13, 7.6, 7.6, 1.5), "#F3E9CF", 1.5) + form(box(8.2, 8.2, 7.6, 7.6, 1.5), mix(warm, "#FFFFFF", 0.5), 1.5) + form(box(14.4, 3.2, 7.6, 7.6, 1.5), warm, 1.5);
  }
  return { s, s24, ...declare(lo(C)) };
}

/* A desk mat, one end still rolled. */
function mat(k, def) {
  const c = MATS[def.mat], flat = box(3, 13.6, 36, 22.8, 2.2), roll = box(34.6, 11.4, 8.8, 27.2, 4.4);
  const s = p(flat, c) + p("M26 13.6H36.8Q39 13.6 39 15.8V34.2Q39 36.4 36.8 36.4H12Q26 31 26 13.6Z", lo(c))
    + line("M6.4 17H33M6.4 33H33M6.4 17V33", isDark(c) ? rimOf(c) : hi(hi(c)), 0.9, `stroke-dasharray="1.6 1.6"`)
    + rimLine(flat, c) + p(flat, "none", ol())
    + p(roll, lo(c)) + p("M39.6 11.4Q43.4 11.6 43.4 15.8V34.2Q43.4 38.4 39.6 38.6Q41.4 25 39.6 11.4Z", lo(lo(c)))
    + line("M37 14.6V35.4", isDark(c) ? rimOf(c) : hi(c), 1) + rimLine(roll, lo(c)) + p(roll, "none", ol());
  const s24 = `<g transform="rotate(-8 12 12)">` + form(box(1.6, 6.6, 17.4, 11.6, 1.4), c, 1.5) + form(box(17, 5.4, 5, 14, 2.5), lo(c), 1.5) + `</g>`;
  return { s: `<g transform="translate(0.8 0)">${tilt(-8, s)}</g>`, s24, ...declare(c) };
}

/* The portrait of a keyboard item: { id, group, def }. A group this file
   does not know, a partner's among them, is a whole keyboard. */
const DRAW = { keycaps, cases: caseOf, artisan, cables: cable, rests: rest, profiles: profile, voices: voice, lights, mats: mat };
export { svgOf } from "./kit.mjs";
export function keyboardPortrait(item) {
  const k = `§${String(item.id).replace(/[^a-z0-9]/gi, "")}`;
  return (DRAW[item.group] || board)(k, item.def || {}, item.face || "");
}
