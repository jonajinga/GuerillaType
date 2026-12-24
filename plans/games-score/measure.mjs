/* What the layers are: their peaks, their loudness, and their fit with the keys.
     node plans/games-score/measure.mjs */
import { compose, themeOf, LAIR_NAMES } from "./notes.js";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../../src/assets/js/games/bout/sound.js", import.meta.url), "utf8");
const PLACES = new Function(`return ${src.match(/const PLACES = (\{[\s\S]*?\n\});/)[1]}`)();
const RATE = 24000, db = (x) => (20 * Math.log10(Math.max(1e-9, x))).toFixed(1);
/* Loudness as the broadcast standard hears it: two filters, then the mean. */
function hear(ch, rate) {
  const biquad = (d, [b0, b1, b2, a1, a2]) => { const o = new Float32Array(d.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; } return o; };
  const shelf = () => { const f = 1681.97, G = 3.99984, Q = 0.70718, K = Math.tan(Math.PI * f / rate), V = 10 ** (G / 20), Vb = V ** 0.49967, a = 1 + K / Q + K * K; return [(V + Vb * K / Q + K * K) / a, 2 * (K * K - V) / a, (V - Vb * K / Q + K * K) / a, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a]; };
  const high = () => { const f = 38.135, Q = 0.50033, K = Math.tan(Math.PI * f / rate), a = 1 + K / Q + K * K; return [1, -2, 1, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a]; };
  return ch.map((d) => biquad(biquad(d, shelf()), high()));
}
export function loud(ch, rate = RATE, secs = 0.4) { const f = hear(ch, rate), n = Math.round(secs * rate), out = []; for (let i = 0; i + n <= f[0].length; i += n >> 2) { let e = 0; for (const d of f) for (let j = i; j < i + n; j++) e += d[j] * d[j] / n; out.push(-0.691 + 10 * Math.log10(Math.max(1e-12, e))); } return out; }
export const mean = (l) => { const g = l.filter((v) => v > -70); return 10 * Math.log10(g.reduce((s, v) => s + 10 ** (v / 10), 0) / Math.max(1, g.length)); };
export const mix = (m, names) => [0, 1].map((c) => { const o = new Float32Array(m.layers.calm[0].length); for (const n of names) { const l = m.layers[n]; if (!l) continue; const d = l[c] || l[0]; for (let i = 0; i < o.length; i++) o[i] += d[i]; } return o; });
const peak = (ch) => ch.reduce((p, d) => d.reduce((q, v) => Math.max(q, Math.abs(v)), p), 0);
/* The step from one sample to the next across the seam, beside the most there is inside. */
const seam = (ch) => { const d = ch[0]; let most = 0; for (let i = 1; i < d.length; i++) most = Math.max(most, Math.abs(d[i] - d[i - 1])); return Math.abs(d[0] - d[d.length - 1]) / most; };
let bad = 0; const chk = (ok, what) => { if (!ok) { bad++; console.log("  FAIL " + what); } };
if (process.argv[1].endsWith("measure.mjs")) for (const name of ["fire", "race", ...LAIR_NAMES]) {
  const t0 = performance.now(), m = compose(themeOf(name, PLACES), RATE), took = performance.now() - t0, drums = ["beat", "more", "most"].filter((k) => m.layers[k]);
  console.log(`\n${name}: ${m.bpm} beats a minute, a loop of ${m.secs.toFixed(1)} s, rendered in ${took.toFixed(0)} ms, ${(Object.values(m.layers).flat().reduce((n, d) => n + d.length * 4, 0) / 1e6).toFixed(1)} MB`);
  const rows = [["calm", ["calm", ...drums.slice(0, 1)]], ["danger", ["calm", ...drums.slice(0, 2), "near"]], ["last", ["calm", ...drums, "near", "last"]]]; let before = null;
  for (const [n, set] of rows) { const x = mix(m, set), l = mean(loud(x)), p = peak(x); console.log(`  ${n.padEnd(7)} peak ${p.toFixed(3)} (${db(p)} dB)  loudness ${l.toFixed(1)}  ${before === null ? "" : `+${(l - before).toFixed(1)} on the one before`}`); chk(p < 0.9 && p > 0.05, `${name} ${n} peak`); if (before !== null) chk(l - before < 6, `${name} ${n} is a jump`); before = l; }
  for (const [k, v] of Object.entries(m.layers)) { const s = seam(v); chk(s <= 1, `${name} ${k} seam ${s}`); }
  for (const k of ["win", "loss"]) { const p = peak(m[k]); console.log(`  ${k.padEnd(7)} peak ${p.toFixed(3)}  loudness ${mean(loud(m[k]).slice(0, 12)).toFixed(1)}`); chk(p < 0.9 && p > 0.05, `${name} ${k} peak`); }
}
if (bad) process.exitCode = 1;
