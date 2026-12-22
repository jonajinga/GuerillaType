/* The framed key cap's key: art/parts/keyboard.mjs keycap() and glyphG(),
   copied here with their two helpers so a quarters drawing needs no more
   of the keyboard's parts than this one key (the site draws quarters in
   the browser, and the whole keyboard would weigh 32 KB). Kept the same
   as the part; art/check.mjs compares the two where both are present. */
const f = (n) => { const r = Math.round(n * 100) / 100; return Object.is(r, -0) ? "0" : String(r); };
const rect = (x, y, w, h, r = 0) => {
  if (!r) return `M${f(x)},${f(y)} H${f(x + w)} V${f(y + h)} H${f(x)} Z`;
  r = Math.min(r, w / 2, h / 2);
  const H = w - 2 * r > 1e-6, V = h - 2 * r > 1e-6, a = `A${f(r)},${f(r)} 0 0 1`;
  return `M${f(x + r)},${f(y)}${H ? ` H${f(x + w - r)}` : ""} ${a} ${f(x + w)},${f(y + r)}${V ? ` V${f(y + h - r)}` : ""} ${a} ${f(x + w - r)},${f(y + h)}${H ? ` H${f(x + r)}` : ""} ${a} ${f(x)},${f(y + h - r)}${V ? ` V${f(y + r)}` : ""} ${a} ${f(x + r)},${f(y)} Z`;
};
export function glyphG(cx, cy, R, fill) {
  const t = R * 0.36, a0 = -0.22 * Math.PI;
  const P = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const o0 = P(a0, R), i0 = P(a0, R - t);
  return `<path d="M${f(o0[0])},${f(o0[1])} A${f(R)},${f(R)} 0 1 0 ${f(cx + R)},${f(cy + R * 0.12)} H${f(cx + R * 0.06)} V${f(cy - t * 0.62)} H${f(cx + R - t)} V${f(cy + R * 0.12 - 0.001)} A${f(R - t)},${f(R - t)} 0 1 1 ${f(i0[0])},${f(i0[1])} Z" fill="${fill}"/>`;
}
export function keycap(t, { x = 2, y = 3, w = 20, h = 18, legend = "G", pressed = 0 } = {}) {
  const p = pressed ? 1.2 : 0;
  let s = `<path d="${rect(x, y + p, w, h - p, 2)}" fill="${t.ink}"/>`;
  const tx = x + 1.6, ty = y + 1.2 + p, tw = w - 4.4, th = h - 5.2 - p * 0.4;
  s += `<path d="${rect(tx, ty, tw, th, 1.6)}" fill="none" stroke="${t.paper}" stroke-width=".9"/>`;
  if (legend === "G") s += glyphG(tx + tw * 0.5, ty + th * 0.5, Math.min(tw, th) * 0.27, t.paper);
  return s;
}
