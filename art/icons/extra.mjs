/* The other icons the board's screens need, so that no screen mixes two
   families: 24 px and at rest only. They are sketches for the boards;
   the chosen style's are drawn at every size when it is built.
   node art/icons/extra.mjs  (writes extra.json) */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { STYLES, Icon, capA } from "./draw.mjs";
import { rect, circ, poly, round, star, bar, line, union, both, less, rim, grow } from "./kit.mjs";
const W = (t) => (t.A ? 2.25 : t.C ? 1.75 : 1.6);
const key = (t, x, y, w, o = {}) => t.form(t.box(x, y, w, w), o);
export const EXTRA = {
  sound: (t) => { t.form(round([[1.5, 8], [6, 8], [12, 2.5], [12, 21.5], [6, 16], [1.5, 16]], t.B ? 1.2 : 0), { axis: 6.5 }); t.ink(line("M15.2,8.2A5.4,5.4 0 0 1 15.2,15.8M18.4,4.9A10,10 0 0 1 18.4,19.1", W(t), t.A ? "butt" : "round")); },
  inbox: (t) => { const tray = poly([[1.5, 12], [8, 12], [9.5, 15.5], [14.5, 15.5], [16, 12], [22.5, 12], [22.5, 21.5], [1.5, 21.5]]); t.form(tray, {}); t.ink(rect(11, 1.5, 2, 6), poly([[7.4, 6.4], [16.6, 6.4], [12, 11.6]])); },
  messages: (t) => t.form(t.A ? poly([[3, 2.5], [21, 2.5], [22.5, 4], [22.5, 15.5], [21, 17], [11, 17], [5.5, 22], [5.5, 17], [3, 17], [1.5, 15.5], [1.5, 4]]) : round([[1.5, 2.5], [22.5, 2.5], [22.5, 17], [11, 17], [5.5, 22], [5.5, 17], [1.5, 17]], [t.B ? 3 : 1, t.B ? 3 : 1, t.B ? 3 : 1, 0, 0, 0, t.B ? 3 : 1]), { side: "edge", marks: [rect(5.5, 6.6, 13, 1.7), rect(5.5, 10.6, 8, 1.7)] }),
  achievements: (t) => { t.form(poly([[5, 1.5], [10.3, 1.5], [13.5, 9.5], [9, 11]]), { side: "light", foot: false }); t.form(poly([[19, 1.5], [13.7, 1.5], [10.5, 9.5], [15, 11]]), { side: "dark", foot: false, over: true }); t.form(circ(12, 15.75, 6.5), { over: true, side: "edge", marks: [star(12, t.B ? 15.4 : 16, 3.4, 0.48)] }); },
  friends: (t) => { t.form("M10.5,20.5C10.5,16 13,14 16.5,14C20.5,14 23,16 23,20.5Z", { side: "dark" }); t.form(circ(16.5, 8.25, 3.9), { side: "dark", foot: false }); t.form("M1,22C1,17 3.6,14.8 8,14.8C12.4,14.8 15,17 15,22Z", { over: true, side: "light" }); t.form(circ(8, 8, 4.75), { over: true, side: "light", foot: false }); },
  camps: (t) => { t.form(poly([[12, 3], [23, 21.5], [1, 21.5]]), { marks: t.A ? [poly([[12, 11.5], [16.4, 21.5], [7.6, 21.5]])] : [] }); if (!t.A) t.cut(poly([[12, 11.5], [16.4, 21.5], [7.6, 21.5]])).ink(rim(poly([[12, 10], [17.4, 21.5], [6.6, 21.5]]), 1.1)); t.ink(bar(10.4, 0.8, 13, 5, 1.6), bar(13.6, 0.8, 11, 5, 1.6)); },
  classes: (t) => { t.form(rect(1.5, 11, 21, 11), { marks: [rect(4.4, 14, 2.4, 3), rect(17.2, 14, 2.4, 3)] }); t.form(poly([[12, 5.5], [18, 10], [18, 22], [6, 22], [6, 10]]), { over: true, marks: [rect(10.4, 16, 3.2, 6), circ(12, 11.8, 1.5)] }); t.ink(rect(11.2, 0.5, 1.6, 6), poly([[12, 0.5], [17.5, 2.2], [12, 4]])); },
  families: (t) => { const h = poly([[12, 2], [23, 11.5], [20, 11.5], [20, 22], [4, 22], [4, 11.5], [1, 11.5]]); t.form(h, { side: "edge", marks: ["M12,18.6C8.4,16.2 7.4,14.4 7.4,12.8C7.4,10.4 10.6,9.8 12,12C13.4,9.8 16.6,10.4 16.6,12.8C16.6,14.4 15.6,16.2 12,18.6Z"] }); },
  keyboards: (t) => { t.ink(line("M12,8V5.4C12,3.4 13.2,2.6 15,2.6H20", W(t))); t.form(t.box(1, 8, 22, 12), { side: "edge", marks: [...(t.C ? [3.6, 6.8, 10, 13.2, 16.4] : [4, 7.6, 11.2, 14.8, 18.2]).map((x) => rect(x, 11, 1.9, 1.9)), rect(t.C ? 5.6 : 6.5, 14.6, t.C ? 10 : 11, 1.9)] }); },
  items: (t) => { t.form(rect(2.5, 9, 19, 13), { side: "edge", marks: [rect(8, 13, 8, 2)] }); t.form(rect(1, 3, 22, 6, t.B ? 1.5 : 0), { side: "dark", over: true, foot: false }); },
  account: (t) => t.form(t.box(1.5, 4, 21, 16.5), { side: "edge", marks: [circ(7.8, 9.6, 2.1), "M4.4,16.2C4.4,13.8 5.8,12.8 7.8,12.8C9.8,12.8 11.2,13.8 11.2,16.2Z", rect(13.6, 8.6, 5.6, 1.7), rect(13.6, 12.6, 4, 1.7)] }),
  signin: (t) => { t.form(rect(12, 2, 10, 20, t.B ? 1.5 : 0), { side: "dark", foot: false }); t.cut(rect(9, 9, 9.5, 6)); t.ink(rect(1.5, 10.9, 9, 2.2), poly([[9.6, 6.8], [16.6, 12], [9.6, 17.2]])); },
  leagues: (t) => { t.ink(rect(3, 1, 18, 2.2)); t.form(poly([[5, 3], [19, 3], [19, 21.5], [12, 16.8], [5, 21.5]]), { foot: false, marks: t.C ? [] : [star(12, 9.6, 4, 0.48)] }); },
  rival: (t) => { t.form("M1.2,21.5C1.2,16.8 3.2,14.6 6.6,14.6C9.4,14.6 11.2,16.4 11.2,21.5Z", { side: "light" }); t.form(circ(6.2, 8.6, 4.3), { side: "light", foot: false }); t.form("M22.8,21.5C22.8,16.8 20.8,14.6 17.4,14.6C14.6,14.6 12.8,16.4 12.8,21.5Z", { side: "dark" }); t.form(circ(17.8, 8.6, 4.3), { side: "dark", foot: false }); t.ink(poly([[12, 0.8], [14, 5], [12, 9.2], [10, 5]])); },
  s60: (t) => t.form(circ(12, 12, 10.5), { side: "edge", marks: [rect(11, 5, 2, 8), rect(11, 11.2, 6, 2)] }),
  s15: (t) => t.form(poly([[14.5, 1], [4, 13.5], [10.5, 13.5], [8.5, 23], [20, 9.5], [13, 9.5]]), { foot: false, side: "light" }),
  daily: (t) => { t.form(circ(12, 12, 5.2), { foot: false }); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; t.ink(bar(12 + Math.cos(a) * 7.6, 12 + Math.sin(a) * 7.6, 12 + Math.cos(a) * 11.3, 12 + Math.sin(a) * 11.3, W(t) + 0.2)); } },
  catchword: (t) => { t.ink(rect(2, 1, 2, 5), rect(20, 1, 2, 5), rect(11, 0.5, 2, 3)); t.form(t.box(6, 4.8, 12, 9.6), { side: "edge", marks: [capA(9.3, 7, 5.4, 5, 1.2)] }); t.ink(poly([[1.5, 16.5], [4, 16.5], [6, 20], [18, 20], [20, 16.5], [22.5, 16.5], [19.6, 22.6], [4.4, 22.6]])); },
  typingrace: (t) => { t.form(round([[1, 11], [5, 10], [8.4, 5], [16, 5], [19.6, 10], [23, 11.4], [23, 18], [1, 18]], t.B ? 1.2 : 0.6), { marks: [poly([[9.6, 7.2], [11.4, 7.2], [11.4, 10.2], [7.6, 10.2]]), poly([[13, 7.2], [15, 7.2], [17, 10.2], [13, 10.2]])], side: "light", foot: true }); for (const x of [6.5, 17.5]) t.cut(circ(x, 18, 4)).ink(less(circ(x, 18, 2.9), circ(x, 18, 1.1))); },
  games: (t) => { t.form(t.box(3, 14, 18, 8.5), { side: "edge", marks: [circ(t.C ? 15 : 17, 17.4, 1.3)] }); t.ink(rect(8.2, 8, 2, 7)); t.form(circ(9.2, 5.6, 4.6), { over: false, side: "edge", foot: t.B }); },
  profile: (t) => { t.form(t.box(1.5, 1.5, 21, 5.8), { side: "light", foot: false, marks: [rect(15.5, 3.6, 4, 1.6)] }); t.form(t.box(1.5, 9.1, 21, 5.8), { side: "light", foot: false, marks: [rect(15.5, 11.2, 4, 1.6)] }); t.form(t.box(1.5, 16.7, 21, 5.8), { side: "dark", foot: false, marks: [rect(15.5, 18.8, 4, 1.6)] }); },
  typingtest: (t) => { t.ink(rect(2, 7, 9, 2.2), rect(2, 14, 6.5, 2.2), rect(18.5, 8.2, 3.5, 1.8)); t.ink(rect(13.9, 3.5, 2, 17), rect(11.6, 2, 6.6, 1.9), rect(11.6, 20.1, 6.6, 1.9)); },
  gauge: (t) => { t.form("M1,19.5V15A11,11 0 0 1 23,15V19.5Z", { foot: true, marks: [bar(12, 15.6, 16.8, 8.4, 2.2, 1.1), circ(12, 15.6, 2)], side: "edge" }); },
  afterrun: (t) => { t.form(poly([[3.5, 1.5], [20.5, 1.5], [20.5, 22.5], [17.7, 20.4], [14.8, 22.5], [12, 20.4], [9.2, 22.5], [6.3, 20.4], [3.5, 22.5]]), { foot: false, side: "light", marks: [rect(7, 6, 10, 1.8), rect(7, 10, 10, 1.8), rect(7, 14, 5, 1.8)] }); },
  look: (t) => { const c = circ(12, 12, 10.5); t.ink(rim(c, W(t)), both(c, rect(12, 0, 12, 24))); if (!t.A) t.cut(both(circ(12, 12, 4.6), rect(12, 0, 12, 24))).ink(both(circ(12, 12, 4.6), rect(0, 0, 12, 24))); },
  reading: (t) => { t.form("M1.5,4.5C5.5,3 9,3.4 11.2,5.2V21C9,19.2 5.5,18.8 1.5,20.2Z", { side: "light", marks: [rect(4, 8, 4.6, 1.6), rect(4, 12, 4.6, 1.6)] }); t.form("M22.5,4.5C18.5,3 15,3.4 12.8,5.2V21C15,19.2 18.5,18.8 22.5,20.2Z", { side: "dark", marks: [rect(15.4, 8, 4.6, 1.6), rect(15.4, 12, 4.6, 1.6)] }); },
  keycap: (t) => { t.form(t.box(1.5, 2, 21, 20.5, 1.3), { side: "light", foot: t.B }); if (t.C) t.ink(rect(1.5, 18, 21, 4)); if (t.A) t.cut(less(t0(4.5, 4, 15, 13), t0(5.9, 5.4, 12.2, 10.2)), capA(8.6, 6.8, 6.8, 7, 1.7)); else t.ink(capA(7.7, 5.6, 8.6, 9.2, 1.9)); },
  access: (t) => { t.ink(circ(12, 3.8, 2.8)); t.ink(line("M3,8.6L9.4,10.2V14.6L6.6,22.4M21,8.6L14.6,10.2V14.6L17.4,22.4", W(t) + 0.6, "butt", "round"), rect(8.6, 9, 6.8, 6.4)); },
  sliders: (t) => { const w = W(t); for (const [y, x] of [[4.5, 15], [12, 7], [19.5, 17]]) { t.ink(rect(1.5, y - w / 2, 21, w)); t.cut(rect(x - 3.4, y - 4, 6.8, 8)); t.form(rect(x - 2.3, y - 3, 4.6, 6, t.B ? 1.2 : 0), { side: "dark", foot: false }); } },
  pin: (t) => { t.ink(bar(12, 14, 12, 23.2, 1.9, 1)); t.form(poly([[7.5, 1.5], [16.5, 1.5], [15.5, 9], [19, 13], [19, 15.5], [5, 15.5], [5, 13], [8.5, 9]]), { foot: true }); },
  restart: (t) => { t.ink(line("M5.6,7.2A8.6,8.6 0 1 1 3.6,14.4", W(t) + 0.4)); t.ink(poly([[2.4, 1.8], [10.6, 9.6], [2.4, 10.4]])); },
  compass: (t) => t.form(circ(12, 12, 10.5), { side: "edge", marks: [poly([[17, 7], [13.6, 13.6], [7, 17], [10.4, 10.4]])] }),
  share: (t) => { t.form(poly([[3, 10], [8, 10], [8, 12], [16, 12], [16, 10], [21, 10], [21, 22], [3, 22]]), { side: "edge" }); t.ink(rect(11, 6, 2, 10), poly([[6.6, 7.4], [12, 1.2], [17.4, 7.4]])); },
  next: (t) => t.ink(rect(2, 10.9 - (t.A ? 0.4 : 0), 13, t.A ? 3 : 2.2), poly([[13.4, 5], [22, 12], [13.4, 19]])),
  /* Second ideas for the places a stranger was slowest to name. */
  v_missions: (t) => { t.form(poly([[1.5, 4.5], [8.5, 1.5], [8.5, 19.5], [1.5, 22.5]]), { side: "light", foot: false }); t.form(poly([[8.5, 1.5], [15.5, 4.5], [15.5, 22.5], [8.5, 19.5]]), { side: "dark", foot: false }); t.form(poly([[15.5, 4.5], [22.5, 1.5], [22.5, 19.5], [15.5, 22.5]]), { side: "light", foot: false }); const x = union(bar(9.6, 8.4, 14.4, 14.6, 2), bar(14.4, 9.4, 9.6, 13.6, 2)); t.A || t.C ? t.cut(x) : t.ink(x); if (t.A) t.cut(rect(8.1, 0, 0.9, 24), rect(15.1, 0, 0.9, 24)); },
  v_bests: (t) => { t.form(poly([[1, 22], [9.4, 8.4], [12.6, 13], [15.4, 10.4], [23, 22]]), { side: "edge", foot: t.B }); t.ink(rect(8.7, 0.8, 1.5, 9), poly([[9.6, 0.8], [17.4, 3.4], [9.6, 6]])); },
  v_bests2: (t) => { t.form(poly([[2, 7], [7.4, 11.4], [12, 3.4], [16.6, 11.4], [22, 7], [20.4, 17], [3.6, 17]]), {}); t.cut(rect(0, 17, 24, 1.2)).ink(rect(3.6, 18.2, 16.8, 3)); },
  v_compete: (t) => { const leaf = (x, y, a, m) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), P = [[0, -3.1], [1.7, 0], [0, 3.1], [-1.7, 0]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); return round(m ? P.map(([u, v]) => [24 - u, v]) : P, 0.8); };
    for (const [x, y, a] of [[4.2, 5.4, 12], [2.6, 10.6, -14], [4, 15.8, -38], [8, 19.8, -62]]) t.ink(leaf(x, y, a)), t.C ? t.form(leaf(x, y, a, 1), { side: "light", foot: false }) : t.ink(leaf(x, y, a, 1)); t.ink(poly([[9.4, 6.4], [12, 4], [14, 4], [14, 15], [16, 15], [16, 17], [9.4, 17], [9.4, 15], [11.6, 15], [11.6, 7.4], [9.4, 8.8]])); },
  v_practice: (t) => { t.form(t.box(1.5, 2, 21, 20.5, 1.3), { side: "light", foot: t.B }); if (t.C) t.ink(rect(1.5, 18, 21, 4)); const g = less(union(circ(12, 10.4, 5.4)), circ(12, 10.4, 3.4), poly([[12.6, 9.4], [20, 5.6], [20, 9.4]])), G = union(g, rect(12.4, 9.8, 5, 2)); t.A ? t.cut(G) : t.ink(G); },
  down: (t) => t.ink(t.A ? poly([[3, 6], [12, 13.6], [21, 6], [21, 11.2], [12, 18.8], [3, 11.2]]) : t.B ? line("M4,8.5L12,16.5L20,8.5", 2.4, "butt", "round") : poly([[4.3, 7.4], [3.1, 8.6], [12, 18.3], [21.6, 9.4], [18.8, 6.6], [12, 14.4]])),
};
function t0(x, y, w, h) { return rect(x, y, w, h, 1); }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
const out = {};
for (const st of STYLES) { out[st] = {}; for (const [id, f] of Object.entries(EXTRA)) { const t = new Icon(st, 24, false); f(t); out[st][id] = t.out(); } }
writeFileSync(new URL("./extra.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
}
